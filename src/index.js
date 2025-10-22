import { DOMTodoEntryList, DOMTodoEntryMaker } from "./dom";
import { TodoEntryList } from "./todo";
import "./reset.css";
import "./todo.css";

const domEntryList = new DOMTodoEntryList();
const entrymaker = new DOMTodoEntryMaker(domEntryList);
entrymaker.display(document.body);

domEntryList.display(document.body);
