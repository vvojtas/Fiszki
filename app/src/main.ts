import "./style.css";
import { registerSW } from "virtual:pwa-register";
import { App } from "./ui/app";

// The new version is installed in the background and used from the next start;
// it never reloads the page during a run.
registerSW({ immediate: true });

void new App(document.getElementById("app")!).start();
