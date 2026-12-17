(function () {
      const mobileBtn = document.getElementById('mobile-menu-btn');
      const mobileNav = document.getElementById('mobile-nav');
      if (mobileBtn && mobileNav) {
        mobileBtn.addEventListener('click', function () {
          const isOpen = !mobileNav.hidden;
          mobileNav.hidden = isOpen;
          mobileBtn.setAttribute('aria-expanded', String(!isOpen));
        });
      }

      const form = document.getElementById('contact-form');
      const successBox = document.getElementById('contact-success');
      const resetBtn = document.getElementById('reset-form-btn');
      const specialBtn = document.getElementById('special-reserve-btn');
      const specialBanner = document.getElementById('special-reserve-banner');
      const nome = document.getElementById('c-nome');
      const tel = document.getElementById('c-tel');
      const dataInput = document.getElementById('c-data');
      const pessoas = document.getElementById('c-pessoas');
      const hora = document.getElementById('c-hora');
      const unavailableBox = document.getElementById('c-unavailable');
      const unavailableMsg = document.getElementById('c-unavailable-msg');
      const msg = document.getElementById('c-msg');

      if (dataInput) {
        dataInput.min = new Date().toISOString().split('T')[0];
      }

      const unavailableHours = ['20:00', '22:00'];

      function syncSpecialBanner() {
        if (!specialBanner || !pessoas) return;
        specialBanner.hidden = pessoas.value !== '8+';
      }

      function checkAvailability() {
        if (!hora || !unavailableBox) return true;
        const h = hora.value;
        const p = pessoas ? pessoas.value : '1';
        if (dataInput && dataInput.value) {
          const day = new Date(dataInput.value + 'T00:00:00Z').getUTCDay();
          if (day === 1) {
            if (unavailableMsg) {
              unavailableMsg.textContent = 'Às segundas-feiras estamos encerrados. Escolhe uma data de terça a domingo.';
            }
            unavailableBox.hidden = false;
            return false;
          }
        }
        if (unavailableHours.includes(h)) {
          if (unavailableMsg) {
            unavailableMsg.textContent = 'As mesas para as ' + h + ' já estão completas. Escolhe outra hora disponível (ex.: 19:00 ou 21:00).';
          }
          unavailableBox.hidden = false;
          return false;
        }
        if (p === '8+' && h === '13:30') {
          if (unavailableMsg) {
            unavailableMsg.textContent = 'Para grupos de 8+ pessoas, o turno das 13:30 está indisponível. Experimenta as 12:30 ou 19:00.';
          }
          unavailableBox.hidden = false;
          return false;
        }
        unavailableBox.hidden = true;
        return true;
      }

      if (hora) hora.addEventListener('change', checkAvailability);
      if (pessoas) pessoas.addEventListener('change', function () {
        syncSpecialBanner();
        checkAvailability();
      });
      if (dataInput) dataInput.addEventListener('change', checkAvailability);

      if (specialBtn) {
        specialBtn.addEventListener('click', function () {
          if (successBox) successBox.hidden = true;
          if (form) form.hidden = false;
          if (pessoas) pessoas.value = '8+';
          if (hora && hora.value === '13:30') hora.value = '19:00';
          syncSpecialBanner();
          checkAvailability();
          if (msg && !msg.value.trim()) {
            msg.value = 'Reserva especial de grupo (+8 pessoas) — Evento/Jantar para cerca de __ convidados.';
          }
          const formSection = document.getElementById('formulario-reserva');
          if (formSection) formSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
          if (nome) nome.focus();
        });
      }

      if (form) {
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          const available = checkAvailability();
          const okNome = nome.value.trim().length >= 2;
          const okTel = tel.value.replace(/\D/g, '').length >= 9;
          const okData = !!(dataInput && dataInput.value);
          const okMsg = msg.value.trim().length >= 10;
          document.getElementById('ce-nome').hidden = okNome;
          document.getElementById('ce-tel').hidden = okTel;
          if (document.getElementById('ce-data')) document.getElementById('ce-data').hidden = okData;
          document.getElementById('ce-msg').hidden = okMsg;
          if (!available) {
            if (hora) hora.focus();
            return;
          }
          if (!okNome || !okTel || !okData || !okMsg) return;

          const pessoasLabel = pessoas ? pessoas.options[pessoas.selectedIndex].text : '1 pessoa';
          const horaVal = hora ? hora.value : '';
          const tipoReserva = pessoas && pessoas.value === '8+' ? 'Reserva especial (Grupo +8 pessoas)' : 'Reserva / Contacto';
          const linhas = [
            '*clube de comida — ' + tipoReserva + '*',
            'Nome: ' + nome.value.trim(),
            'Telefone / WhatsApp: ' + tel.value.trim(),
            'Data: ' + dataInput.value,
            'Pessoas: ' + pessoasLabel,
            'Hora: ' + horaVal,
            'Mensagem: ' + msg.value.trim()
          ];
          const waUrl = 'https://wa.me/244924381534?text=' + encodeURIComponent(linhas.join('\n'));
          const waLink = document.getElementById('wa-fallback-link');
          const summaryEl = document.getElementById('contact-summary');
          if (waLink) waLink.href = waUrl;
          if (summaryEl) {
            summaryEl.textContent = 'Obrigado, ' + nome.value.trim() + '! Os teus dados (' + dataInput.value + ' às ' + horaVal + ', ' + pessoasLabel + ') foram enviados para o WhatsApp oficial +244 924 381 534.';
          }
          window.open(waUrl, '_blank', 'noopener');
          form.hidden = true;
          successBox.hidden = false;
        });
      }
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          form.reset();
          syncSpecialBanner();
          checkAvailability();
          successBox.hidden = true;
          form.hidden = false;
          nome.focus();
        });
      }
    })();
