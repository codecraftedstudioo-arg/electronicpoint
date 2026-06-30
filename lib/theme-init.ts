/** Inline script: aplica tema guardado antes del primer paint (sin flash). */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("ep-theme");var d=document.documentElement;if(t==="light"){d.classList.remove("dark");d.classList.add("light")}else{d.classList.remove("light");d.classList.add("dark")}}catch(e){document.documentElement.classList.add("dark")}})();`;
