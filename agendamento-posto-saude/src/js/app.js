document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('agendamento-form');
  const nomeEl = document.getElementById('nome');
  const especialidadeEl = document.getElementById('especialidade');
  const dataEl = document.getElementById('data');
  const horaEl = document.getElementById('hora');
  const mensagemEl = document.getElementById('mensagem');
  const listaEl = document.getElementById('lista-agendamentos');

  const STORAGE_KEY = 'agendamentos';

  const today = new Date();
  const todayISO = today.toISOString().split('T')[0];
  dataEl.min = todayISO;
  dataEl.value = todayISO;

  function getAppointments() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function setAppointments(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function generateTimeSlots() {
    const slots = [];
    const start = 8 * 60; // 08:00
    const end = 17 * 60 + 30; // 17:30
    for (let m = start; m <= end; m += 30) {
      const h = String(Math.floor(m / 60)).padStart(2, '0');
      const min = String(m % 60).padStart(2, '0');
      slots.push(`${h}:${min}`);
    }
    return slots;
  }

  function isSlotTaken(date, time) {
    return getAppointments().some(a => a.data === date && a.hora === time);
  }

  function renderAvailableTimes(date) {
    const slots = generateTimeSlots();
    const taken = new Set(getAppointments()
      .filter(a => a.data === date)
      .map(a => a.hora));
    horaEl.innerHTML = '';

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Selecione um horário';
    horaEl.appendChild(placeholder);

    slots.forEach(time => {
      if (!taken.has(time)) {
        const opt = document.createElement('option');
        opt.value = time;
        opt.textContent = time;
        horaEl.appendChild(opt);
      }
    });

    horaEl.disabled = horaEl.options.length <= 1;
  }

  function showMessage(text, type = 'success') {
    mensagemEl.textContent = text;
    mensagemEl.className = `mensagem show ${type}`;
  }

  function clearMessage() {
    mensagemEl.textContent = '';
    mensagemEl.className = 'mensagem';
  }

  function renderAppointmentsList(date) {
    const items = getAppointments().filter(a => a.data === date);
    listaEl.innerHTML = '';
    if (items.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'Nenhuma consulta agendada para esta data.';
      li.style.opacity = '0.85';
      listaEl.appendChild(li);
      return;
    }

    items.forEach(a => {
      const li = document.createElement('li');
      const meta = document.createElement('div');
      meta.className = 'meta';
      meta.textContent = `${a.nome} — ${a.especialidade} • ${a.data} às ${a.hora}`;

      const btn = document.createElement('button');
      btn.className = 'cancelar';
      btn.textContent = 'Cancelar';
      btn.addEventListener('click', () => {
        const updated = getAppointments().filter(x => x.id !== a.id);
        setAppointments(updated);
        showMessage('Agendamento cancelado.', 'success');
        renderAvailableTimes(dataEl.value);
        renderAppointmentsList(dataEl.value);
      });

      li.appendChild(meta);
      li.appendChild(btn);
      listaEl.appendChild(li);
    });
  }

  function submitForm(e) {
    e.preventDefault();
    clearMessage();

    const nome = nomeEl.value.trim();
    const especialidade = especialidadeEl.value;
    const data = dataEl.value;
    const hora = horaEl.value;

    if (!nome || !especialidade || !data || !hora) {
      showMessage('Preencha todos os campos.', 'error');
      return;
    }

    if (isSlotTaken(data, hora)) {
      showMessage('Horário indisponível. Escolha outro horário.', 'error');
      return;
    }

    const id = (window.crypto && crypto.randomUUID) ? crypto.randomUUID() : String(Date.now());
    const appointment = { id, nome, especialidade, data, hora };
    const list = getAppointments();
    list.push(appointment);
    setAppointments(list);

    form.reset();
    dataEl.value = data; // manter a data selecionada

    renderAvailableTimes(data);
    renderAppointmentsList(data);
    showMessage('Consulta agendada com sucesso!', 'success');
  }

  form.addEventListener('submit', submitForm);
  dataEl.addEventListener('change', () => {
    clearMessage();
    renderAvailableTimes(dataEl.value);
    renderAppointmentsList(dataEl.value);
  });

  // Inicialização
  renderAvailableTimes(dataEl.value);
  renderAppointmentsList(dataEl.value);
});