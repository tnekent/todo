import { DOMTodoEntry } from "./dom";
import { TodoEntry } from "./todo";

const entry = new TodoEntry("buy food", "no sweets", new Date());
const entry2 = new TodoEntry("sleep", "", new Date(2026, 7, 20));
const domEntry = new DOMTodoEntry(entry);
const domEntry2 = new DOMTodoEntry(entry2);
domEntry.display(document.body);
domEntry2.display(document.body);
