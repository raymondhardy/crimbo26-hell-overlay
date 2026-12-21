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
// script writes nothing for them, so KoLmafia serves them as usual. The overlay saves crimbohell's settings and
// starts it with KoLmafia commands (set, crimbohell) through the relay command endpoint, not through this script.

void main() {
	string [string] fields = form_fields();
	if (fields contains "action") return;

	buffer page = visit_url();
	string config = "<script>window.hgConfig = { targets: " + get_property("crimbo_26_targetpoi").to_json()
		+ ", element: " + get_property("crimbo_26_element").to_json()
		+ ", hash: " + my_hash().to_json() + " };</script>";
	if (page.contains_text("</body>"))
		page.replace_string("</body>", config + "<script src=\"/crimbo26_hell_overlay.js\"></script></body>");
	write(page);
}
