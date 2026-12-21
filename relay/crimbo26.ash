// relay/crimbo26.ash: relay browser overlay for Crimbo Island's Endless Hell Labyrinth (crimbo26.php).
//
// - Accessible Mode: every room link is coloured by its room's element (hot red, cold blue, stench green,
//   spooky gray, sleaze purple, physical black), with a small legend.
// - A "Mine farthest diamond Giant Vein" button, and the D key: finds the physical Giant Vein of Gems you have not
//   taken from yet that is farthest from the start room, opens it, and takes a bunch (choice 1658, 1 adventure).
// - One-click settings for libraryaddict's crimbohell script: which points of interest it visits
//   (crimbo_26_targetpoi) and which element it keeps to (crimbo_26_element), plus a Run button with a turns field
//   (crimbohell is installed with this project through dependencies.txt).
//
// Only the page itself is changed. Requests with an action (the map data, choices, leaving) are left alone: the
// script writes nothing for them, so KoLmafia serves them as usual. "hgset" requests are answered here and never
// reach KoL.

boolean [string] ELEMENT_CHOICES = $strings[hot, cold, stench, spooky, sleaze, physical]; // or "" for any

// Saves crimbohell's settings. Targets are point-of-interest names (plain words only); the element must be one of
// the list above.
void save_settings(string [string] fields) {
	string targets = "";
	foreach k, t in fields["targets"].split_string(",") {
		if (t == "") continue;
		if (!create_matcher("^[A-Za-z' .-]+$", t).find()) { write("bad target: " + t); return; }
		targets += (targets == "" ? "" : ",") + t;
	}
	string el = fields["element"];
	if (el != "" && !(ELEMENT_CHOICES contains el)) { write("bad element: " + el); return; }

	set_property("crimbo_26_targetpoi", targets);
	set_property("crimbo_26_element", el);
	write("ok");
}

void main() {
	string [string] fields = form_fields();
	if (fields contains "hgset") { save_settings(fields); return; }
	if (fields contains "action") return;

	buffer page = visit_url();
	string config = "<script>window.hgConfig = { targets: " + get_property("crimbo_26_targetpoi").to_json()
		+ ", element: " + get_property("crimbo_26_element").to_json()
		+ ", hash: " + my_hash().to_json() + " };</script>";
	if (page.contains_text("</body>"))
		page.replace_string("</body>", config + "<script src=\"/crimbo26_hell_overlay.js\"></script></body>");
	write(page);
}
