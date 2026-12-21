// relay/crimbo26.ash: relay browser overlay for Crimbo Island's Endless Hell Labyrinth (crimbo26.php).
//
// - Accessible Mode: every room link is coloured by its room's element (hot red, cold blue, stench green,
//   spooky gray, sleaze purple, physical black), with a small legend.
// - A "Mine farthest diamond Giant Vein" button, and the D key: finds the physical Giant Vein of Gems you have not
//   taken from yet that is farthest from the start room, opens it, and takes a bunch (choice 1658, 1 adventure).
//
// Only the page itself is changed. Requests with an action (the map data, choices, leaving) are left alone: the
// script writes nothing for them, so KoLmafia serves them as usual.

void main() {
	if (form_fields() contains "action") return;
	buffer page = visit_url();
	if (page.contains_text("</body>"))
		page.replace_string("</body>", "<script src=\"/hellgems_overlay.js\"></script></body>");
	write(page);
}
