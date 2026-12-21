/**
 * MCU WebApps — IPST-WiFi (ESP32) Hardware Pinout Reference Banner
 * Aligns MCU_WebApps hardware labs with /MyLaB/IoT IPST-WiFi Pinout Standard:
 * - On-board LED: GPIO 18 (NOT GPIO 2)
 * - Push Button (SW1/BOOT): GPIO 0 (INPUT_PULLUP, Active-LOW)
 * - DHT11/DHT22 DATA: GPIO 33
 * - Analog Input (VR/KNOB-S): GPIO 36 (VP) [12-bit: 0-4095]
 * - Relay 1 (Fan) / Relay 2 (Mist): GPIO 5 / GPIO 23
 * - OLED SSD1306 (I2C 0x3C): SDA = GPIO 21, SCL = GPIO 22
 */
(function () {
  'use strict';

  function injectPinoutBanner() {
    if (document.getElementById('ipst-pinout-banner')) return;
    const main = document.querySelector('main') || document.body;
    if (!main) return;

    const style = document.createElement('style');
    style.textContent = `
      #ipst-pinout-banner { max-width: 1360px; margin: 0.75rem auto 0; padding: 0 1.25rem; font-family: 'Prompt', sans-serif; }
      .ipst-box { background: linear-gradient(135deg, rgba(15,23,42,0.92), rgba(30,41,59,0.85)); border: 1px solid rgba(52,211,153,0.4); border-radius: 12px; padding: 0.65rem 1rem; color: #e2e8f0; font-size: 0.82rem; }
      .ipst-head { display: flex; align-items: center; justify-content: space-between; gap: 0.75rem; flex-wrap: wrap; cursor: pointer; }
      .ipst-title { display: inline-flex; align-items: center; gap: 8px; font-weight: 600; color: #34d399; }
      .ipst-toggle { background: rgba(52,211,153,0.14); color: #34d399; border: 1px solid rgba(52,211,153,0.4); border-radius: 999px; padding: 2px 10px; font-size: 0.74rem; font-family: 'Prompt', sans-serif; cursor: pointer; }
      .ipst-grid { display: none; grid-template-columns: repeat(auto-fit, minmax(185px, 1fr)); gap: 0.55rem; margin-top: 0.75rem; padding-top: 0.7rem; border-top: 1px solid rgba(148,163,184,0.2); }
      .ipst-grid.open { display: grid; }
      .ipst-pin { background: rgba(7,11,19,0.75); border: 1px solid rgba(148,163,184,0.22); border-radius: 8px; padding: 0.45rem 0.65rem; }
      .ipst-pin .k { color: #94a3b8; font-size: 0.72rem; display: block; }
      .ipst-pin .v { font-family: 'JetBrains Mono', monospace; color: #38bdf8; font-weight: 600; font-size: 0.8rem; }
      @media print { #ipst-pinout-banner { display: none !important; } }
    `;
    document.head.appendChild(style);

    const wrap = document.createElement('div');
    wrap.id = 'ipst-pinout-banner';
    wrap.innerHTML = `
      <div class="ipst-box">
        <div class="ipst-head" id="ipst-head-btn">
          <span class="ipst-title">
            <i class="fa-solid fa-microchip"></i>
            มาตรฐานขาบอร์ด IPST-WiFi (ESP32) — ตรงกับใบงานปฏิบัติการห้องแล็บ IoT
          </span>
          <span style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
            <span style="font-family:'JetBrains Mono',monospace;font-size:0.74rem;color:#cbd5e1;">LED:18 • SW1:0 • DHT:33 • VR:36 • Relay:5/23 • OLED:21/22</span>
            <button type="button" class="ipst-toggle" id="ipst-toggle-btn">ดูรายละเอียดขาทั้งหมด ▾</button>
          </span>
        </div>
        <div class="ipst-grid" id="ipst-pin-grid">
          <div class="ipst-pin"><span class="k">On-board Status LED</span><span class="v">GPIO 18 (ห้ามใช้ GPIO 2)</span></div>
          <div class="ipst-pin"><span class="k">Push Button (SW1 / BOOT)</span><span class="v">GPIO 0 (INPUT_PULLUP)</span></div>
          <div class="ipst-pin"><span class="k">DHT11 / DHT22 (DATA)</span><span class="v">GPIO 33</span></div>
          <div class="ipst-pin"><span class="k">Analog VR / KNOB-S</span><span class="v">GPIO 36 (VP) • 12-bit</span></div>
          <div class="ipst-pin"><span class="k">Relay 1 (พัดลม) / Relay 2 (พ่นหมอก)</span><span class="v">GPIO 5 / GPIO 23</span></div>
          <div class="ipst-pin"><span class="k">OLED SSD1306 (I2C 0x3C)</span><span class="v">SDA: GPIO 21 • SCL: GPIO 22</span></div>
        </div>
      </div>
    `;

    main.parentNode.insertBefore(wrap, main);
    const head = document.getElementById('ipst-head-btn');
    const grid = document.getElementById('ipst-pin-grid');
    const btn = document.getElementById('ipst-toggle-btn');
    head.addEventListener('click', () => {
      const open = grid.classList.toggle('open');
      btn.textContent = open ? 'ซ่อนรายละเอียด ▴' : 'ดูรายละเอียดขาทั้งหมด ▾';
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', injectPinoutBanner);
  else injectPinoutBanner();
})();
