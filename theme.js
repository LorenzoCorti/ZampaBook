/* Copyright © 2026 — ZampaBook. All rights reserved. See LICENSE. */
'use strict';
// Il tema segue esclusivamente le impostazioni del dispositivo.
(()=>{
  const system=matchMedia('(prefers-color-scheme: dark)');
  function apply(){
    const dark=system.matches;
    document.documentElement.dataset.theme=dark?'dark':'light';
    document.querySelector('meta[name="theme-color"]').content=dark?'#18191b':'#345e50';
  }
  if(system.addEventListener)system.addEventListener('change',apply);else if(system.addListener)system.addListener(apply);
  apply();
})();
