const STORAGE_KEYS = {
  patients: 'pm_patients',
  appointments: 'pm_appointments',
  doctors: 'pm_doctors'
};

const sampleDoctors = [
  { id: crypto.randomUUID(), name: 'د. أحمد سمير', specialty: 'باطنة عامة', phone: '01012345678', schedule: 'السبت - الثلاثاء' },
  { id: crypto.randomUUID(), name: 'د. منى خالد', specialty: 'أطفال', phone: '01122446688', schedule: 'الأحد - الأربعاء' },
  { id: crypto.randomUUID(), name: 'د. كريم عادل', specialty: 'قلب وأوعية', phone: '01299887766', schedule: 'الإثنين - الخميس' }
];

const records = [
  { title: 'متابعة ضغط الدم', patient: 'محمد علي', date: '2026-06-12' },
  { title: 'تحليل سكر تراكمي', patient: 'سارة حسن', date: '2026-06-10' },
  { title: 'مراجعة علاج حساسية', patient: 'نور محمود', date: '2026-06-08' }
];

const samplePatients = [
  {
    id: crypto.randomUUID(),
    name: 'محمد علي',
    phone: '01012345678',
    dob: '1988-03-12',
    gender: 'ذكر',
    address: 'القاهرة - مدينة نصر',
    notes: 'متابعة ضغط الدم كل شهر',
    lastVisit: '2026-06-12'
  },
  {
    id: crypto.randomUUID(),
    name: 'سارة حسن',
    phone: '01123456789',
    dob: '1994-11-04',
    gender: 'أنثى',
    address: 'الجيزة - الدقي',
    notes: 'حساسية من البنسلين',
    lastVisit: '2026-06-10'
  },
  {
    id: crypto.randomUUID(),
    name: 'نور محمود',
    phone: '01234567890',
    dob: '2016-07-18',
    gender: 'أنثى',
    address: 'الإسكندرية - سموحة',
    notes: 'زيارة أطفال دورية',
    lastVisit: '2026-06-08'
  }
];

const sampleAppointments = [
  { id: crypto.randomUUID(), patient: 'محمد علي', doctor: 'د. أحمد سمير', date: '2026-06-22', time: '10:30', reason: 'متابعة' },
  { id: crypto.randomUUID(), patient: 'سارة حسن', doctor: 'د. كريم عادل', date: '2026-06-23', time: '12:00', reason: 'كشف' }
];

const page = document.body.dataset.page;

document.addEventListener('DOMContentLoaded', () => {
  seedData();
  setupSidebar();
  setupPage();
});

function seedData() {
  // أول تشغيل للواجهة يحصل على بيانات تجريبية قابلة للتعديل والحذف.
  if (!localStorage.getItem(STORAGE_KEYS.patients)) {
    savePatients(samplePatients);
  }

  if (!localStorage.getItem(STORAGE_KEYS.appointments)) {
    saveAppointments(sampleAppointments);
  }

  if (!localStorage.getItem(STORAGE_KEYS.doctors)) {
    saveDoctors(sampleDoctors);
  }
}

function setupSidebar() {
  const toggle = document.querySelector('[data-toggle-sidebar]');
  const sidebar = document.getElementById('sidebar');

  if (!toggle || !sidebar) return;

  toggle.addEventListener('click', () => sidebar.classList.toggle('open'));

  document.addEventListener('click', event => {
    if (!sidebar.classList.contains('open')) return;
    if (sidebar.contains(event.target) || toggle.contains(event.target)) return;
    sidebar.classList.remove('open');
  });
}

function setupPage() {
  if (page === 'dashboard') setupDashboard();
  if (page === 'patients') setupPatientsPage();
  if (page === 'search') setupSearchPage();
  if (page === 'patient-details') setupPatientDetailsPage();
  if (page === 'appointments') setupAppointmentsPage();
  if (page === 'doctors') renderDoctors();
  if (page === 'records') renderRecordsPage();
  if (page === 'reports') renderReports();
  if (page === 'login') setupLogin();
}

function getPatients() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.patients) || '[]');
}

function savePatients(patients) {
  localStorage.setItem(STORAGE_KEYS.patients, JSON.stringify(patients));
}

function getAppointments() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.appointments) || '[]');
}

function saveAppointments(appointments) {
  localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(appointments));
}

function getDoctors() {
  return JSON.parse(localStorage.getItem(STORAGE_KEYS.doctors) || '[]');
}

function saveDoctors(doctors) {
  localStorage.setItem(STORAGE_KEYS.doctors, JSON.stringify(doctors));
}

function setupDashboard() {
  const patients = getPatients();
  const appointments = getAppointments();
  const doctors = getDoctors();

  setText('[data-stat="patients"]', patients.length);
  setText('[data-stat="appointments"]', appointments.length);
  setText('[data-stat="doctors"]', doctors.length);
  setText('[data-stat="records"]', records.length);
  setText('#heroPatientsCount', patients.length);

  renderMiniPatients('#recentPatients', patients.slice(0, 4));

  const searchInput = document.getElementById('dashboardSearch');
  const results = document.getElementById('dashboardSearchResults');

  searchInput?.addEventListener('input', () => {
    const matches = filterPatients(searchInput.value).slice(0, 5);
    results.innerHTML = matches.length ? patientMiniMarkup(matches) : emptyMarkup('لا توجد نتائج مطابقة');
  });
}

function setupPatientsPage() {
  const form = document.getElementById('patientForm');
  const search = document.getElementById('patientSearch');
  const resetBtn = document.getElementById('resetFormBtn');

  renderPatients();

  form.addEventListener('submit', event => {
    event.preventDefault();
    const patients = getPatients();
    const id = document.getElementById('patientId').value;
    const payload = readPatientForm();

    // نفس النموذج يستخدم للإضافة والتعديل حسب وجود رقم تعريف للمريض.
    if (id) {
      const index = patients.findIndex(patient => patient.id === id);
      patients[index] = { ...patients[index], ...payload };
    } else {
      patients.unshift({ id: crypto.randomUUID(), ...payload, lastVisit: new Date().toISOString().slice(0, 10) });
    }

    savePatients(patients);
    clearPatientForm();
    renderPatients(search.value);
  });

  search.addEventListener('input', () => renderPatients(search.value));
  resetBtn.addEventListener('click', clearPatientForm);
  setupImportExport();
  setupPatientDialog();
}

function readPatientForm() {
  return {
    name: document.getElementById('patientName').value.trim(),
    phone: document.getElementById('patientPhone').value.trim(),
    dob: document.getElementById('patientDob').value,
    gender: document.getElementById('patientGender').value,
    address: document.getElementById('patientAddress').value.trim(),
    notes: document.getElementById('patientNotes').value.trim()
  };
}

function clearPatientForm() {
  document.getElementById('patientForm').reset();
  document.getElementById('patientId').value = '';
  document.getElementById('formTitle').textContent = 'إضافة مريض جديد';
}

function renderPatients(query = '') {
  const patients = filterPatients(query);
  const tbody = document.getElementById('patientsTableBody');
  const cards = document.getElementById('patientCards');
  const countLabel = document.getElementById('patientsCountLabel');

  countLabel.textContent = `${patients.length} مريض`;

  tbody.innerHTML = patients.length
    ? patients.map(patient => `
      <tr>
        <td><strong>${escapeHtml(patient.name)}</strong><br><small>${escapeHtml(patient.gender)}</small></td>
        <td>${escapeHtml(patient.phone)}</td>
        <td>${calculateAge(patient.dob)} سنة</td>
        <td>${formatDate(patient.lastVisit)}</td>
        <td>${patientActions(patient.id)}</td>
      </tr>
    `).join('')
    : `<tr><td colspan="5">${emptyMarkup('لا توجد بيانات مرضى')}</td></tr>`;

  cards.innerHTML = patients.length
    ? patients.map(patient => `
      <article class="patient-card">
        <div>
          <h3>${escapeHtml(patient.name)}</h3>
          <p>${escapeHtml(patient.phone)} - ${calculateAge(patient.dob)} سنة</p>
        </div>
        ${patientActions(patient.id)}
      </article>
    `).join('')
    : emptyMarkup('لا توجد بيانات مرضى');

  bindPatientActions();
}

function patientActions(id) {
  return `
    <div class="action-row">
      <a class="icon-btn" href="patient-details.html?id=${id}">صفحة التفاصيل</a>
      <button class="icon-btn" type="button" data-view="${id}">عرض سريع</button>
      <button class="icon-btn" type="button" data-edit="${id}">تعديل</button>
      <button class="icon-btn danger" type="button" data-delete="${id}">حذف</button>
    </div>
  `;
}

function bindPatientActions() {
  document.querySelectorAll('[data-view]').forEach(button => {
    button.addEventListener('click', () => showPatientDetails(button.dataset.view));
  });

  document.querySelectorAll('[data-edit]').forEach(button => {
    button.addEventListener('click', () => editPatient(button.dataset.edit));
  });

  document.querySelectorAll('[data-delete]').forEach(button => {
    button.addEventListener('click', () => deletePatient(button.dataset.delete));
  });
}

function editPatient(id) {
  const patient = getPatients().find(item => item.id === id);
  if (!patient) return;

  document.getElementById('patientId').value = patient.id;
  document.getElementById('patientName').value = patient.name;
  document.getElementById('patientPhone').value = patient.phone;
  document.getElementById('patientDob').value = patient.dob;
  document.getElementById('patientGender').value = patient.gender;
  document.getElementById('patientAddress').value = patient.address;
  document.getElementById('patientNotes').value = patient.notes;
  document.getElementById('formTitle').textContent = 'تعديل بيانات المريض';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deletePatient(id) {
  const confirmed = confirm('هل تريد حذف بيانات هذا المريض؟');
  if (!confirmed) return;

  savePatients(getPatients().filter(patient => patient.id !== id));
  renderPatients(document.getElementById('patientSearch').value);
}

function setupPatientDialog() {
  const dialog = document.getElementById('patientDialog');
  document.querySelector('[data-close-dialog]')?.addEventListener('click', () => dialog.close());
}

function showPatientDetails(id) {
  const patient = getPatients().find(item => item.id === id);
  const dialog = document.getElementById('patientDialog');
  const details = document.getElementById('patientDetails');
  if (!patient || !dialog) return;

  details.innerHTML = `
    ${detailLine('اسم المريض', patient.name)}
    ${detailLine('رقم الهاتف', patient.phone)}
    ${detailLine('تاريخ الميلاد', formatDate(patient.dob))}
    ${detailLine('العمر', `${calculateAge(patient.dob)} سنة`)}
    ${detailLine('النوع', patient.gender)}
    ${detailLine('العنوان', patient.address || 'غير مسجل')}
    ${detailLine('ملاحظات طبية', patient.notes || 'لا توجد ملاحظات')}
  `;
  dialog.showModal();
}

function detailLine(label, value) {
  return `<div class="detail-line"><span>${label}</span><strong>${escapeHtml(value)}</strong></div>`;
}

function setupImportExport() {
  const exportBtn = document.getElementById('exportBtn');
  const importBtn = document.getElementById('importBtn');
  const importFile = document.getElementById('importFile');

  exportBtn.addEventListener('click', () => {
    exportPatientsToExcel();
  });

  importBtn.addEventListener('click', () => importFile.click());

  importFile.addEventListener('change', event => {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const imported = await readPatientsSpreadsheet(file, reader.result);
        if (!Array.isArray(imported)) throw new Error('Invalid format');
        savePatients(imported.map(item => ({ ...item, id: item.id || crypto.randomUUID() })));
        renderPatients();
        alert('تم استيراد البيانات بنجاح');
      } catch {
        alert('ملف غير صالح. برجاء اختيار ملف Excel صحيح بنفس أعمدة التصدير.');
      }
    };
    if (file.name.toLowerCase().endsWith('.xlsx')) {
      reader.readAsArrayBuffer(file);
    } else {
      reader.readAsText(file);
    }
  });
}

function exportPatientsToExcel() {
  const rows = getPatients().map(patient => ({
    'اسم المريض': patient.name,
    'رقم الهاتف': patient.phone,
    'تاريخ الميلاد': patient.dob,
    'النوع': patient.gender,
    'العنوان': patient.address,
    'ملاحظات طبية': patient.notes,
    'آخر زيارة': patient.lastVisit
  }));

  if (window.XLSX) {
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Patients');
    XLSX.writeFile(workbook, 'patients-data.xlsx');
    return;
  }

  const html = buildExcelHtmlTable(rows);
  downloadBlob(html, 'patients-data.xls', 'application/vnd.ms-excel;charset=utf-8');
}

async function readPatientsSpreadsheet(file, content) {
  if (file.name.toLowerCase().endsWith('.xlsx')) {
    if (!window.XLSX) throw new Error('XLSX library unavailable');
    const workbook = XLSX.read(content, { type: 'array' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    return normalizeImportedPatients(XLSX.utils.sheet_to_json(firstSheet, { defval: '' }));
  }

  if (file.name.toLowerCase().endsWith('.csv')) {
    return normalizeImportedPatients(parseCsv(content));
  }

  return normalizeImportedPatients(parseExcelHtmlOrXml(content));
}

function normalizeImportedPatients(rows) {
  return rows
    .map(row => ({
      id: row.id || row.ID || crypto.randomUUID(),
      name: pickValue(row, ['اسم المريض', 'الاسم', 'name', 'Name']),
      phone: pickValue(row, ['رقم الهاتف', 'الهاتف', 'phone', 'Phone']),
      dob: normalizeDate(pickValue(row, ['تاريخ الميلاد', 'dob', 'Date of birth'])),
      gender: pickValue(row, ['النوع', 'gender', 'Gender']),
      address: pickValue(row, ['العنوان', 'address', 'Address']),
      notes: pickValue(row, ['ملاحظات طبية', 'الملاحظات', 'notes', 'Notes']),
      lastVisit: normalizeDate(pickValue(row, ['آخر زيارة', 'lastVisit', 'Last visit'])) || new Date().toISOString().slice(0, 10)
    }))
    .filter(patient => patient.name && patient.phone);
}

function pickValue(row, keys) {
  const key = keys.find(item => row[item] !== undefined && row[item] !== null && row[item] !== '');
  return key ? String(row[key]).trim() : '';
}

function normalizeDate(value) {
  if (!value) return '';
  if (typeof value === 'number') {
    const date = new Date(Math.round((value - 25569) * 86400 * 1000));
    return date.toISOString().slice(0, 10);
  }
  const text = String(value).trim();
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? text : date.toISOString().slice(0, 10);
}

function buildExcelHtmlTable(rows) {
  const headers = ['اسم المريض', 'رقم الهاتف', 'تاريخ الميلاد', 'النوع', 'العنوان', 'ملاحظات طبية', 'آخر زيارة'];
  const body = rows.map(row => `<tr>${headers.map(header => `<td>${escapeHtml(row[header] || '')}</td>`).join('')}</tr>`).join('');
  return `<!doctype html><html dir="rtl"><head><meta charset="utf-8"></head><body><table><thead><tr>${headers.map(header => `<th>${header}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></body></html>`;
}

function parseExcelHtmlOrXml(text) {
  const doc = new DOMParser().parseFromString(text, 'text/html');
  const rows = [...doc.querySelectorAll('tr')].map(row => [...row.children].map(cell => cell.textContent.trim()));
  return rowsToObjects(rows);
}

function parseCsv(text) {
  const rows = text.split(/\r?\n/).filter(Boolean).map(line => line.split(',').map(cell => cell.trim()));
  return rowsToObjects(rows);
}

function rowsToObjects(rows) {
  const [headers = [], ...body] = rows;
  return body.map(row => Object.fromEntries(headers.map((header, index) => [header, row[index] || ''])));
}

function downloadBlob(content, filename, type) {
  const blob = new Blob([content], { type });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  URL.revokeObjectURL(link.href);
}

function setupSearchPage() {
  const input = document.getElementById('searchPageInput');
  const results = document.getElementById('searchPageResults');
  const count = document.getElementById('searchCount');

  const render = () => {
    const matches = filterPatients(input.value);
    count.textContent = `${matches.length} نتيجة`;
    results.innerHTML = matches.length
      ? matches.map(patient => `
        <article class="mini-item">
          <div>
            <h3>${escapeHtml(patient.name)}</h3>
            <p>${escapeHtml(patient.phone)} - ${escapeHtml(patient.address || 'بدون عنوان')}</p>
          </div>
          <a class="btn btn-soft" href="patient-details.html?id=${patient.id}">عرض التفاصيل</a>
        </article>
      `).join('')
      : emptyMarkup('لا توجد نتائج مطابقة');
  };

  input.addEventListener('input', render);
  render();
}

function setupPatientDetailsPage() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get('id');
  const patient = getPatients().find(item => item.id === id) || getPatients()[0];
  const target = document.getElementById('detailsPageContent');

  if (!patient) {
    target.innerHTML = emptyMarkup('لا يوجد مريض لعرض بياناته');
    return;
  }

  target.innerHTML = `
    ${detailLine('اسم المريض', patient.name)}
    ${detailLine('رقم الهاتف', patient.phone)}
    ${detailLine('تاريخ الميلاد', formatDate(patient.dob))}
    ${detailLine('العمر', `${calculateAge(patient.dob)} سنة`)}
    ${detailLine('النوع', patient.gender)}
    ${detailLine('العنوان', patient.address || 'غير مسجل')}
    ${detailLine('ملاحظات طبية', patient.notes || 'لا توجد ملاحظات')}
    <div class="hero-actions">
      <a class="btn btn-primary" href="patients.html">تعديل من صفحة المرضى</a>
      <a class="btn btn-soft" href="appointments.html">حجز موعد</a>
    </div>
  `;
}

function setupAppointmentsPage() {
  const form = document.getElementById('appointmentForm');
  renderAppointments();

  form.addEventListener('submit', event => {
    event.preventDefault();
    const appointments = getAppointments();
    appointments.unshift({
      id: crypto.randomUUID(),
      patient: document.getElementById('appointmentPatient').value.trim(),
      doctor: document.getElementById('appointmentDoctor').value.trim(),
      date: document.getElementById('appointmentDate').value,
      time: document.getElementById('appointmentTime').value,
      reason: document.getElementById('appointmentReason').value.trim()
    });
    saveAppointments(appointments);
    form.reset();
    renderAppointments();
  });
}

function renderAppointments() {
  const appointments = getAppointments().sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  setText('#appointmentsCount', `${appointments.length} موعد`);
  document.getElementById('appointmentsList').innerHTML = appointments.length
    ? appointments.map(item => `
      <article class="mini-item">
        <div>
          <h3>${escapeHtml(item.patient)}</h3>
          <p>${escapeHtml(item.doctor)} - ${escapeHtml(item.reason || 'زيارة')}</p>
        </div>
        <strong>${formatDate(item.date)} ${escapeHtml(item.time)}</strong>
      </article>
    `).join('')
    : emptyMarkup('لا توجد مواعيد مسجلة');
}

function renderDoctors() {
  const doctors = getDoctors();
  const grid = document.getElementById('doctorsGrid');
  setText('#doctorsCountLabel', `${doctors.length} طبيب`);
  setupDoctorForm();

  grid.innerHTML = doctors.length ? doctors.map(doctor => `
    <article class="doctor-card">
      <span class="doctor-avatar">🩺</span>
      <div>
        <h3>${doctor.name}</h3>
        <p>${doctor.specialty}</p>
      </div>
      <p>الهاتف: ${doctor.phone}</p>
      <p>المواعيد: ${doctor.schedule}</p>
      <div class="action-row">
        <a class="btn btn-soft" href="appointments.html">حجز موعد</a>
        <button class="icon-btn" type="button" data-edit-doctor="${doctor.id}">تعديل</button>
        <button class="icon-btn danger" type="button" data-delete-doctor="${doctor.id}">حذف</button>
      </div>
    </article>
  `).join('') : emptyMarkup('لا يوجد أطباء مسجلون');

  bindDoctorActions();
}

function setupDoctorForm() {
  const form = document.getElementById('doctorForm');
  if (!form || form.dataset.ready) return;

  form.dataset.ready = 'true';
  form.addEventListener('submit', event => {
    event.preventDefault();
    const doctors = getDoctors();
    const id = document.getElementById('doctorId').value;
    const payload = {
      name: document.getElementById('doctorName').value.trim(),
      specialty: document.getElementById('doctorSpecialty').value.trim(),
      phone: document.getElementById('doctorPhone').value.trim(),
      schedule: document.getElementById('doctorSchedule').value.trim()
    };

    if (id) {
      const index = doctors.findIndex(doctor => doctor.id === id);
      doctors[index] = { ...doctors[index], ...payload };
    } else {
      doctors.unshift({ id: crypto.randomUUID(), ...payload });
    }

    saveDoctors(doctors);
    clearDoctorForm();
    renderDoctors();
  });

  document.getElementById('resetDoctorFormBtn').addEventListener('click', clearDoctorForm);
}

function bindDoctorActions() {
  document.querySelectorAll('[data-edit-doctor]').forEach(button => {
    button.addEventListener('click', () => editDoctor(button.dataset.editDoctor));
  });

  document.querySelectorAll('[data-delete-doctor]').forEach(button => {
    button.addEventListener('click', () => deleteDoctor(button.dataset.deleteDoctor));
  });
}

function editDoctor(id) {
  const doctor = getDoctors().find(item => item.id === id);
  if (!doctor) return;

  document.getElementById('doctorId').value = doctor.id;
  document.getElementById('doctorName').value = doctor.name;
  document.getElementById('doctorSpecialty').value = doctor.specialty;
  document.getElementById('doctorPhone').value = doctor.phone;
  document.getElementById('doctorSchedule').value = doctor.schedule;
  document.getElementById('doctorFormTitle').textContent = 'تعديل بيانات الطبيب';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteDoctor(id) {
  if (!confirm('هل تريد حذف هذا الطبيب؟')) return;
  saveDoctors(getDoctors().filter(doctor => doctor.id !== id));
  renderDoctors();
}

function clearDoctorForm() {
  document.getElementById('doctorForm').reset();
  document.getElementById('doctorId').value = '';
  document.getElementById('doctorFormTitle').textContent = 'إضافة طبيب';
}

function renderRecordsPage() {
  document.getElementById('medicalRecordsPage').innerHTML = records.map(record => `
    <article class="mini-item">
      <div>
        <h3>${record.title}</h3>
        <p>${record.patient}</p>
      </div>
      <strong>${formatDate(record.date)}</strong>
    </article>
  `).join('');
}

function renderReports() {
  const patients = getPatients();
  const appointments = getAppointments();
  const doctors = getDoctors();
  const maleCount = patients.filter(patient => patient.gender === 'ذكر').length;
  const femaleCount = patients.filter(patient => patient.gender === 'أنثى').length;

  setText('[data-report="patients"]', patients.length);
  setText('[data-report="appointments"]', appointments.length);
  setText('[data-report="doctors"]', doctors.length);
  setText('[data-report="records"]', records.length);

  document.getElementById('genderReport').innerHTML = [
    { label: 'ذكر', value: maleCount },
    { label: 'أنثى', value: femaleCount }
  ].map(item => barMarkup(item.label, item.value, patients.length)).join('');

  document.getElementById('recordsList').innerHTML = records.map(record => `
    <article class="mini-item">
      <div>
        <h3>${record.title}</h3>
        <p>${record.patient}</p>
      </div>
      <strong>${formatDate(record.date)}</strong>
    </article>
  `).join('');
}

function barMarkup(label, value, total) {
  const percent = total ? Math.round((value / total) * 100) : 0;
  return `
    <div class="bar-row">
      <strong>${label}: ${value}</strong>
      <div class="bar-track"><div class="bar-fill" style="width: ${percent}%"></div></div>
    </div>
  `;
}

function setupLogin() {
  const form = document.getElementById('loginForm');
  const message = document.getElementById('loginMessage');

  form.addEventListener('submit', event => {
    event.preventDefault();
    message.textContent = 'تم تسجيل الدخول بنجاح. جاري تحويلك...';
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 700);
  });
}

function filterPatients(query = '') {
  const normalized = query.trim().toLowerCase();
  return getPatients().filter(patient => {
    return patient.name.toLowerCase().includes(normalized) || patient.phone.includes(normalized);
  });
}

function renderMiniPatients(selector, patients) {
  const target = document.querySelector(selector);
  if (!target) return;
  target.innerHTML = patients.length ? patientMiniMarkup(patients) : emptyMarkup('لا توجد بيانات مرضى');
}

function patientMiniMarkup(patients) {
  return patients.map(patient => `
    <article class="mini-item">
      <div>
        <h3>${escapeHtml(patient.name)}</h3>
        <p>${escapeHtml(patient.phone)}</p>
      </div>
      <strong>${calculateAge(patient.dob)} سنة</strong>
    </article>
  `).join('');
}

function emptyMarkup(text) {
  return `<div class="empty-state">${text}</div>`;
}

function calculateAge(dob) {
  if (!dob) return '-';
  const birth = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const monthDiff = now.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birth.getDate())) age -= 1;
  return age;
}

function formatDate(date) {
  if (!date) return '-';
  return new Intl.DateTimeFormat('ar-EG', { dateStyle: 'medium' }).format(new Date(date));
}

function setText(selector, value) {
  const element = document.querySelector(selector);
  if (element) element.textContent = value;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}
