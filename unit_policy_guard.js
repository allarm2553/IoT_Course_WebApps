/**
 * =========================================================================
 * MCU WebApps — Universal Unit Lock & Submission Time Window Guard
 * Loaded by all learning units (Ports 3001 - 3016) from http://localhost:3000/
 * Enforces instructor lock/unlock & openAt/closeAt deadlines in real time.
 * =========================================================================
 */
(function () {
  const PORT_TO_LAB = {
    '3001': 'basic_mcu',
    '3002': 'basic_install',
    '3003': 'digital_io',
    '3004': 'analog_input',
    '3005': 'basic_pwm',
    '3006': 'dht_ultrasonic',
    '3007': 'display_i2c',
    '3008': 'sensor_display',
    '3009': 'esp32_wifi',
    '3010': 'esp32_webserver',
    '3011': 'esp32_websocket',
    '3012': 'esp32_mqtt',
    '3013': 'nodejs_nodered',
    '3014': 'mqtt_nodered_dashboard',
    '3015': 'postgresql_nodered_logger',
    '3016': 'docker_foundation',
    '3017': 'esp32_captive_portal',
    '3018': 'influxdb_grafana_iot'
  };

  const isLocalHost = ['localhost', '127.0.0.1'].includes(window.location.hostname);
  const currentPort = window.location.port;
  let labId = PORT_TO_LAB[currentPort];
  if (!labId) {
    const pathname = window.location.pathname || '';
    labId = Object.values(PORT_TO_LAB).find(id => pathname.includes('/' + id + '/') || pathname.endsWith('/' + id));
  }
  if (!labId) return; // Not a recognized lab unit

  const PORTAL_API = isLocalHost
    ? `${window.location.protocol}//${window.location.hostname}:3000/api/unit-policies`
    : '../unit_policies.json';
  let currentPolicy = { locked: false, openAt: '', closeAt: '', note: '' };
  let serverOffsetMs = 0;

  function getServerNow() {
    return new Date(Date.now() + serverOffsetMs);
  }

  function formatThaiDateTime(isoStr) {
    if (!isoStr) return '-';
    const d = new Date(isoStr);
    if (isNaN(d.getTime())) return isoStr;
    return d.toLocaleString('th-TH', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  function formatCountdown(ms) {
    if (ms <= 0) return '00:00:00';
    const totalSec = Math.floor(ms / 1000);
    const days = Math.floor(totalSec / 86400);
    const hrs = String(Math.floor((totalSec % 86400) / 3600)).padStart(2, '0');
    const mins = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const secs = String(totalSec % 60).padStart(2, '0');
    return days > 0 ? `${days} วัน ${hrs}:${mins}:${secs}` : `${hrs}:${mins}:${secs}`;
  }

  function evaluateAccess() {
    const now = getServerNow();
    if (currentPolicy.locked) {
      return {
        allowed: false,
        code: 'LOCKED',
        color: '#f43f5e',
        bg: 'rgba(244, 63, 94, 0.16)',
        text: `🔒 ครูผู้สอนล็อคการส่งงานหน่วยนี้ชั่วคราว (ไม่สามารถส่งแบบทดสอบหรือใบงานได้ในขณะนี้)${currentPolicy.note ? ' — ' + currentPolicy.note : ''}`
      };
    }

    if (currentPolicy.openAt) {
      const openDate = new Date(currentPolicy.openAt);
      if (!isNaN(openDate.getTime()) && now < openDate) {
        return {
          allowed: false,
          code: 'NOT_OPEN',
          color: '#fbbf24',
          bg: 'rgba(234, 179, 8, 0.16)',
          text: `⏳ ยังไม่ถึงเวลาเปิดรับส่งงาน (เปิดเวลา ${formatThaiDateTime(currentPolicy.openAt)} • อีก ${formatCountdown(openDate - now)})`
        };
      }
    }

    if (currentPolicy.closeAt) {
      const closeDate = new Date(currentPolicy.closeAt);
      if (!isNaN(closeDate.getTime())) {
        if (now > closeDate) {
          return {
            allowed: false,
            code: 'EXPIRED',
            color: '#f43f5e',
            bg: 'rgba(244, 63, 94, 0.16)',
            text: `⏰ หมดเวลาส่งงานแล้ว (ปิดรับเมื่อ ${formatThaiDateTime(currentPolicy.closeAt)}) — กรุณาติดต่อครูผู้สอนเพื่อปลดล็อค`
          };
        }
        return {
          allowed: true,
          code: 'OPEN_TIMED',
          color: '#34d399',
          bg: 'rgba(16, 185, 129, 0.14)',
          text: `⏱️ เปิดรับส่งงานถึง ${formatThaiDateTime(currentPolicy.closeAt)} (เหลือเวลาอีก ${formatCountdown(closeDate - now)})${currentPolicy.note ? ' • ' + currentPolicy.note : ''}`
        };
      }
    }

    return { allowed: true, code: 'OPEN', color: '', bg: '', text: '' };
  }

  function ensureBannerEl() {
    let el = document.getElementById('mcu-unit-policy-banner');
    if (!el) {
      el = document.createElement('div');
      el.id = 'mcu-unit-policy-banner';
      el.style.cssText = 'display:none;padding:0.55rem 1.25rem;text-align:center;font-family:"Prompt",sans-serif;font-size:0.82rem;font-weight:600;border-bottom:1px solid rgba(255,255,255,0.12);position:relative;z-index:999;';
      const header = document.querySelector('header');
      if (header && header.parentNode) {
        header.parentNode.insertBefore(el, header.nextSibling);
      } else {
        document.body.prepend(el);
      }
    }
    return el;
  }

  function applyPolicyToUI() {
    const status = evaluateAccess();
    const banner = ensureBannerEl();

    if (status.text) {
      banner.style.display = 'block';
      banner.style.background = status.bg;
      banner.style.color = status.color;
      banner.style.borderBottomColor = status.color;
      banner.textContent = status.text;
    } else {
      banner.style.display = 'none';
    }

    // Toggle visual disabled state on submission buttons
    const submitSelectors = [
      'button[onclick*="submitQuizToSheets"]',
      'button[onclick*="submitLabSheetToSheets"]'
    ];
    document.querySelectorAll(submitSelectors.join(',')).forEach(btn => {
      if (!status.allowed) {
        btn.dataset.policyBlocked = '1';
        btn.style.opacity = '0.48';
        btn.style.cursor = 'not-allowed';
        btn.title = status.text;
      } else if (btn.dataset.policyBlocked === '1') {
        delete btn.dataset.policyBlocked;
        btn.style.opacity = '';
        btn.style.cursor = '';
        btn.title = '';
      }
    });
  }

  function wrapSubmitFunction(fnName) {
    const orig = window[fnName];
    if (typeof orig !== 'function' || orig.__policyWrapped) return;
    const wrapped = function (...args) {
      const status = evaluateAccess();
      if (!status.allowed) {
        alert(status.text);
        return;
      }
      return orig.apply(this, args);
    };
    wrapped.__policyWrapped = true;
    window[fnName] = wrapped;
  }

  async function syncPolicy() {
    try {
      const res = await fetch(PORTAL_API, { cache: 'no-store' });
      if (!res.ok) return;
      const data = await res.json();
      if (data.serverTime) {
        serverOffsetMs = new Date(data.serverTime).getTime() - Date.now();
      }
      const map = data.policies || data || {};
      if (map[labId]) {
        currentPolicy = map[labId];
      } else {
        currentPolicy = { locked: false, openAt: '', closeAt: '', note: '' };
      }
      applyPolicyToUI();
    } catch (e) {
      // Master Portal unreachable — fail open cleanly
    }
  }

  window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
      wrapSubmitFunction('submitQuizToSheets');
      wrapSubmitFunction('submitLabSheetToSheets');
      syncPolicy();
    }, 300);
    setInterval(syncPolicy, 15000);
    setInterval(applyPolicyToUI, 1000);
  });
})();
