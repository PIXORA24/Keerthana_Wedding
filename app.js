(function () {
  'use strict';

  /* ═══════════════════════════════════════════════════════════
     CONFIGURATION
     ═══════════════════════════════════════════════════════════ */

  var EVENTS = {
    wedding: {
      title:         'Wedding Ceremony',
      calendarTitle: 'Keerthana & Shravan Wedding',
      date:          '2026-04-10T11:41:00+05:30',
      duration:      4,
      venue:         'Shubhalaxmi Auditorium',
      address:       'Benjanpadav, Bantwal, Karnataka 574219',
      lat:           12.904474613001197,
      lng:           74.97528888025847
    },
    mehendi: {
      title:         'Mehendi Ceremony',
      calendarTitle: 'Keerthana & Shravan Mehendi',
      date:          '2026-04-08T19:30:00+05:30',
      duration:      5,
      venue:         'Kalpavraksha House',
      address:       'Pallamajal Kallagudde, Bantwal',
      lat:           12.89118259617451,
      lng:           75.00963868137455
    },
    reception: {
      title:         'Reception',
      calendarTitle: 'Keerthana & Shravan Reception',
      date:          '2026-04-11T11:00:00+05:30',
      duration:      5,
      venue:         'Kalpavraksha House',
      address:       'Pallamajal Kallagudde, Bantwal',
      lat:           12.89118259617451,
      lng:           75.00963868137455
    }
  };

  /* ═══════════════════════════════════════════════════════════
     PLATFORM DETECTION
     ═══════════════════════════════════════════════════════════ */

  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

  /* ═══════════════════════════════════════════════════════════
     DOM REFERENCES
     ═══════════════════════════════════════════════════════════ */

  var envelopeScreen = document.getElementById('envelopeScreen');
  var envelope       = document.getElementById('envelope');
  var goldenBurst    = document.getElementById('goldenBurst');
  var navDim         = document.getElementById('navDim');
  var mainContent    = document.getElementById('mainContent');
  var video          = document.getElementById('weddingVideo');
  var audio          = document.getElementById('bgMusic');
  var soundBtn       = document.getElementById('soundToggle');
  var weddingSection = document.getElementById('weddingSection');

  /* ═══════════════════════════════════════════════════════════
     STATE
     ═══════════════════════════════════════════════════════════ */

  var envelopeOpened  = false;
  var soundOn         = true;
  var videoInView     = true;
  var navigatingAway  = false;

  /* ═══════════════════════════════════════════════════════════
     HELPERS
     ═══════════════════════════════════════════════════════════ */

  function formatGCalDate(d) {
    return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  }

  function formatICSDate(d) {
    return d.toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  }

  /* ═══════════════════════════════════════════════════════════
     ENVELOPE
     ═══════════════════════════════════════════════════════════ */

  envelope.addEventListener('click', function () {
    if (envelopeOpened) return;
    envelopeOpened = true;

    // 1. Start opening animation (seal + flap + letter)
    envelope.classList.add('opening');

    // 2. Golden light burst at mid-animation
    setTimeout(function () {
      goldenBurst.classList.add('active');
    }, 600);

    // 3. Reveal content + start playback
    setTimeout(function () {
      // Fade out burst
      goldenBurst.classList.remove('active');

      // Hide envelope screen
      envelopeScreen.classList.add('hidden');

      // Show main content
      mainContent.classList.add('visible');

      // Show sound toggle
      soundBtn.classList.add('visible');

      // Start video with sound (user gesture chain)
      video.muted = false;
      video.play().then(function () {
        // Video playing with sound — great
      }).catch(function () {
        // Autoplay blocked — try muted
        video.muted = true;
        soundOn = false;
        soundBtn.textContent = '\uD83D\uDD07'; // 🔇
        video.play().catch(function () {});
      });
    }, 1400);
  });

  /* ═══════════════════════════════════════════════════════════
     VIDEO / AUDIO CROSSFADE ON SCROLL
     When user scrolls past the video, pause video and play
     background music. When they scroll back, reverse.
     ═══════════════════════════════════════════════════════════ */

  var videoObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!envelopeOpened || navigatingAway) return;

      videoInView = entry.isIntersecting;

      if (entry.isIntersecting) {
        // Scrolled back to video section
        audio.pause();
        if (soundOn) video.muted = false;
        video.play().catch(function () {});
      } else {
        // Scrolled past video section
        video.pause();
        if (soundOn) {
          video.muted = true;
          audio.volume = 1;
          audio.play().catch(function () {});
        }
      }
    });
  }, { threshold: 0.25 });

  videoObserver.observe(weddingSection);

  /* ═══════════════════════════════════════════════════════════
     SOUND TOGGLE
     ═══════════════════════════════════════════════════════════ */

  soundBtn.addEventListener('click', function () {
    soundOn = !soundOn;
    soundBtn.textContent = soundOn ? '\uD83D\uDD0A' : '\uD83D\uDD07'; // 🔊 / 🔇

    if (soundOn) {
      if (videoInView) {
        video.muted = false;
      } else {
        audio.volume = 1;
        audio.play().catch(function () {});
      }
    } else {
      video.muted = true;
      audio.pause();
    }
  });

  /* ═══════════════════════════════════════════════════════════
     NAVIGATE WITH FADE
     Smooth dark-fade transition before navigating away.
     ═══════════════════════════════════════════════════════════ */

  function navigateWithFade(url) {
    if (navigatingAway) return;
    navigatingAway = true;
    navDim.classList.add('active');

    // Fade out whichever audio is playing
    if (soundOn) {
      video.muted = true;
      var fadeAudio = audio;
      if (!audio.paused) {
        var vol = audio.volume;
        var fade = setInterval(function () {
          vol = Math.max(0, vol - 0.15);
          fadeAudio.volume = vol;
          if (vol <= 0) {
            clearInterval(fade);
            fadeAudio.pause();
          }
        }, 30);
      }
    }

    setTimeout(function () {
      window.location.href = url;
    }, 300);
  }

  /* ═══════════════════════════════════════════════════════════
     MAP (DIRECTIONS) BUTTONS
     ═══════════════════════════════════════════════════════════ */

  document.querySelectorAll('.map-btn').forEach(function (btn) {
    var eventData = EVENTS[btn.dataset.event];
    if (!eventData) return;

    var dest = eventData.lat + ',' + eventData.lng;
    var url = isIOS
      ? 'maps://maps.apple.com/?daddr=' + dest
      : 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(dest);

    btn.href = url;

    btn.addEventListener('click', function (e) {
      e.preventDefault();
      navigateWithFade(url);
    });
  });

  /* ═══════════════════════════════════════════════════════════
     CALENDAR BUTTONS
     ═══════════════════════════════════════════════════════════ */

  document.querySelectorAll('.cal-btn').forEach(function (btn) {
    var eventData = EVENTS[btn.dataset.event];
    if (!eventData) return;

    btn.addEventListener('click', function (e) {
      e.preventDefault();

      var start    = new Date(eventData.date);
      var end      = new Date(start.getTime() + eventData.duration * 3600000);
      var location = eventData.venue + ', ' + eventData.address;

      if (isIOS) {
        // iOS: generate .ics file and open it
        var ics = [
          'BEGIN:VCALENDAR',
          'VERSION:2.0',
          'PRODID:-//Wedding Invite//EN',
          'BEGIN:VEVENT',
          'DTSTART:' + formatICSDate(start),
          'DTEND:' + formatICSDate(end),
          'SUMMARY:' + eventData.calendarTitle,
          'LOCATION:' + location,
          'DESCRIPTION:' + eventData.title + ' - ' + eventData.venue,
          'END:VEVENT',
          'END:VCALENDAR'
        ].join('\r\n');

        var blob    = new Blob([ics], { type: 'text/calendar' });
        var blobUrl = URL.createObjectURL(blob);
        navigateWithFade(blobUrl);
      } else {
        // Android / Desktop: Google Calendar
        var googleUrl =
          'https://calendar.google.com/calendar/render?action=TEMPLATE' +
          '&text='     + encodeURIComponent(eventData.calendarTitle) +
          '&dates='    + formatGCalDate(start) + '/' + formatGCalDate(end) +
          '&details='  + encodeURIComponent(eventData.title + ' at ' + eventData.venue) +
          '&location=' + encodeURIComponent(location);

        navigateWithFade(googleUrl);
      }
    });
  });

  /* ═══════════════════════════════════════════════════════════
     SCROLL REVEAL (Intersection Observer)
     ═══════════════════════════════════════════════════════════ */

  var revealObserver = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
      }
    });
  }, { threshold: 0.15 });

  document.querySelectorAll('.reveal').forEach(function (el) {
    revealObserver.observe(el);
  });

  /* ═══════════════════════════════════════════════════════════
     VISIBILITY CHANGE (pause when tab hidden)
     ═══════════════════════════════════════════════════════════ */

  document.addEventListener('visibilitychange', function () {
    if (!envelopeOpened) return;

    if (document.hidden) {
      video.pause();
      audio.pause();
    } else if (!navigatingAway) {
      if (videoInView) {
        video.play().catch(function () {});
      } else if (soundOn) {
        audio.play().catch(function () {});
      }
    }
  });

  /* ═══════════════════════════════════════════════════════════
     BFCACHE RETURN (back gesture)
     ═══════════════════════════════════════════════════════════ */

  window.addEventListener('pageshow', function (e) {
    if (e.persisted && envelopeOpened) {
      navigatingAway = false;
      navDim.classList.remove('active');

      // Reset audio volume
      audio.volume = 1;

      if (videoInView) {
        video.muted = !soundOn;
        video.play().catch(function () {});
      } else if (soundOn) {
        audio.play().catch(function () {});
      }
    }
  });

  /* ═══════════════════════════════════════════════════════════
     FOCUS RETURN (alt-tab back)
     ═══════════════════════════════════════════════════════════ */

  window.addEventListener('focus', function () {
    if (!envelopeOpened || navigatingAway || document.hidden) return;

    if (videoInView) {
      video.play().catch(function () {});
    } else if (soundOn) {
      audio.play().catch(function () {});
    }
  });

})();
