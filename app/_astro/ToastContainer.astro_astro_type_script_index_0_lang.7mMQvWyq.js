import{r as e,t}from"./toast.store.CexD7AXD.js";var n=document.getElementById(`toast-container`);n&&e.subscribe(e=>{n.innerHTML=``,e.forEach(e=>{let r=document.createElement(`div`);r.className=`pointer-events-auto flex items-start gap-3 p-4 rounded-xl shadow-lg border backdrop-blur-md transition-all duration-200 `+(e.type===`success`?`bg-stone-900/95 dark:bg-stone-900/95 text-stone-100 border-emerald-500/50`:e.type===`error`?`bg-stone-900/95 dark:bg-stone-900/95 text-stone-100 border-red-500/50`:e.type===`warning`?`bg-stone-900/95 dark:bg-stone-900/95 text-stone-100 border-amber-500/50`:`bg-stone-900/95 dark:bg-stone-900/95 text-stone-100 border-blue-500/50`),r.innerHTML=`
          <i class="${e.type===`success`?`fa-solid fa-circle-check text-emerald-400`:e.type===`error`?`fa-solid fa-triangle-exclamation text-red-400`:e.type===`warning`?`fa-solid fa-triangle-exclamation text-amber-400`:`fa-solid fa-circle-info text-blue-400`} text-lg shrink-0 mt-0.5" aria-hidden="true"></i>
          <div class="flex-1 min-w-0">
            ${e.title?`<div class="text-xs font-bold font-heading mb-0.5">${e.title}</div>`:``}
            <div class="text-xs leading-relaxed opacity-90">${e.message}</div>
          </div>
          <button type="button" aria-label="Cerrar notificación" class="text-stone-400 hover:text-stone-200 transition-colors p-1 cursor-pointer">
            <i class="fa-solid fa-xmark text-xs"></i>
          </button>
        `;let i=r.querySelector(`button`);i&&i.addEventListener(`click`,()=>{t(e.id)}),n.appendChild(r)})});