// hellgems.ash: mine the small Gem Veins in Crimbo Island's Endless Hell Labyrinth (crimbo26.php).
//
// Usage: hellgems [count] [nodiamond]
//   count      most veins to mine this run (each costs 1 adventure); default: all you can reach
//   nodiamond  skip the physical (Hell diamond) veins
//
// Order: veins you have not mined yet. Coloured ones first (hot, cold, stench, spooky, sleaze), one of each element
// in turn, farthest from the start room first and working back in. Diamond (physical) veins come last, also
// farthest first. Each vein is choice 1647 ("Mine the Vein (1 Adventure)"); the script picks that option only after
// it has seen the choice on the page.

script "hellgems";

int N = 1333;
int C = 666;
int PROTO_GEM_VEIN = 3;
int CHOICE_GEM_VEIN = 1647;
int KEEP_ADVENTURES = 2; // stop here so the day still has a couple of adventures
string [int] ELEMENT_NAME = { 1: "physical", 2: "hot", 3: "cold", 4: "stench", 5: "spooky", 6: "sleaze" };

record vein {
	int x;
	int y;
	int el;
	float dist;
};

// room index -> [element+exits byte, proto, gate]
int [int] room_maze;
int [int] room_proto;
int [int] room_gate;
boolean [int] spent;
int [int] tower_next;
boolean [int] tower_open;

void fetch_labyrinth() {
	int since = 0;
	for page from 1 to 200 {
		string text = visit_url("crimbo26.php?action=updates&since=" + since, false);
		if (!text.contains_text("\"rooms\""))
			abort("Could not read the labyrinth (is Crimbo Island still there?)");

		matcher room = create_matcher("\\[(\\d+),(\\d+),-?\\d+,(\\d+),\"(?:[^\"\\\\]|\\\\.)*\",(\\d+),\"[^\"]*\"\\]", text);
		while (room.find()) {
			int i = room.group(1).to_int();
			room_maze[i] = room.group(2).to_int();
			room_proto[i] = room.group(3).to_int();
			room_gate[i] = room.group(4).to_int();
		}

		matcher sp = create_matcher("\"spent\":\\[([\\d,]*)\\]", text);
		if (sp.find()) {
			foreach k, s in sp.group(1).split_string(",")
				if (s != "") spent[s.to_int()] = true;
		}

		matcher towers = create_matcher("\"towers\":\\{([^}]*)\\}", text);
		if (towers.find()) {
			matcher t = create_matcher("\"(\\d+)\":\\[(\\d+),(\\d+)\\]", towers.group(1));
			while (t.find()) {
				int g = t.group(1).to_int();
				tower_next[g] = t.group(2).to_int();
				tower_open[g] = t.group(3) != "0";
			}
		}

		matcher more = create_matcher("\"more\":true", text);
		matcher seq = create_matcher("\"seq\":(\\d+)", text);
		if (!more.find() || !seq.find()) break;
		int next = seq.group(1).to_int();
		if (next == since) break;
		since = next;
	}
}

// A room behind a guard tower that is not open yet cannot be entered (the same walk as the map page's lockedBy()).
boolean locked(int gate) {
	int g = gate;
	for hops from 1 to 100 {
		if (g == 0 || !(tower_next contains g)) return false;
		if (!tower_open[g]) return true;
		g = tower_next[g];
	}
	return false;
}

vein [int] plan(boolean include_diamond) {
	vein [int, int] by_el;
	foreach i, proto in room_proto {
		if (proto != PROTO_GEM_VEIN || spent[i] || locked(room_gate[i])) continue;
		vein v;
		v.x = (i % N) - C;
		v.y = (i / N) - C;
		v.el = room_maze[i] & 7;
		v.dist = square_root(to_float(v.x * v.x + v.y * v.y));
		by_el[v.el, count(by_el[v.el])] = v;
	}
	foreach el in by_el
		sort by_el[el] by -value.dist;

	vein [int] order;
	int [int] coloured = { 0: 2, 1: 3, 2: 4, 3: 5, 4: 6 };
	int [int] next;
	boolean more = true;
	while (more) {
		more = false;
		foreach k, el in coloured {
			if (next[el] < count(by_el[el])) {
				order[count(order)] = by_el[el, next[el]];
				next[el] += 1;
				more = true;
			}
		}
	}
	if (include_diamond)
		foreach k, v in by_el[1]
			order[count(order)] = v;
	return order;
}

// Varargs, so running "hellgems" with nothing after it just runs instead of asking for a value.
void main(string... args) {
	int max = -1;
	boolean include_diamond = true;
	string words = "";
	foreach k, a in args words += " " + a;
	foreach k, w in words.to_lower_case().split_string("[ ,]+") {
		if (w == "") continue;
		if (create_matcher("^\\d+$", w).find()) max = w.to_int();
		else if (w == "nodiamond") include_diamond = false;
		else if (w == "diamond") include_diamond = true;
		else abort("Unknown argument \"" + w + "\". Usage: hellgems [count] [nodiamond]");
	}

	if (handling_choice()) abort("Finish the open choice (" + last_choice() + ") first.");

	fetch_labyrinth();
	vein [int] order = plan(include_diamond);
	int [string] left;
	foreach k, v in order left[ELEMENT_NAME[v.el]] += 1;
	string summary = "";
	foreach el, n in left summary += " " + el + "=" + n;
	print("Unmined gem veins you can reach: " + count(order) + " (" + summary.substring(min(1, length(summary))) + ")");
	if (max < 0) max = count(order);

	int [string] gained;
	int mined = 0;
	int misses = 0;
	foreach k, v in order {
		if (mined >= max) break;
		if (my_adventures() <= KEEP_ADVENTURES) { print("Stopping with " + my_adventures() + " adventures left."); break; }
		if (my_inebriety() > inebriety_limit()) { print("You are falling-down drunk; stopping."); break; }

		string page = visit_url("crimbo26.php?action=poi&pos=" + v.x + "," + v.y + "&page=1", false);
		if (!handling_choice() || last_choice() != CHOICE_GEM_VEIN || !page.contains_text("A Gem Vein")) {
			if (handling_choice())
				abort("Expected a Gem Vein at " + v.x + "," + v.y + " but got choice " + last_choice() + "; stopping so you can look.");
			print("No gem vein to mine at " + v.x + "," + v.y + "; skipping.", "gray");
			misses += 1;
			if (misses >= 5) abort("Five veins in a row could not be opened; stopping.");
			continue;
		}
		misses = 0;

		string result = run_choice(1);
		mined += 1;
		string what = "nothing";
		matcher m = create_matcher("You acquire (?:an item: )?(?:<b>)?(?:(\\d+) )?(Hell [a-z]+)", result);
		if (m.find()) {
			int n = m.group(1) == "" ? 1 : m.group(1).to_int();
			what = n + " " + m.group(2);
			gained[m.group(2)] += n;
		}
		print("Mined " + ELEMENT_NAME[v.el] + " vein at " + v.x + "," + v.y + " (" + round(v.dist) + " out): " + what);
	}

	string got = "";
	foreach g, n in gained got += ", " + n + " " + g;
	print("Done: mined " + mined + " vein" + (mined == 1 ? "" : "s") + "." + (got == "" ? "" : " Gained" + got.substring(1) + "."));
}
