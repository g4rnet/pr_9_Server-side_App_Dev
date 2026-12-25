// Спільна логіка і сторінки журналу: студенти, предмети, успішність.
// Використовується і в ПР9 (PHP-сторінки), і в ПР10 (Vue Router).
// Адреса API задається глобально: window.JOURNAL_API
(function () {
  function api() { return window.JOURNAL_API; }

  function toFormData(obj) {
    var fd = new FormData();
    for (var k in obj) fd.append(k, obj[k]);
    return fd;
  }

  // oid — початковий id з бази; по ньому сервер знаходить запис, навіть якщо id змінили
  function withOid(list) {
    return (list || []).map(function (x) {
      return Object.assign({}, x, { id: Number(x.id), oid: Number(x.id) });
    });
  }

  function idError(list, row, id) {
    if (!Number.isInteger(id) || id < 1) return 'ID має бути додатним цілим числом';
    var taken = list.some(function (o) { return o.oid !== row.oid && Number(o.id) === id; });
    return taken ? 'ID ' + id + ' уже зайнятий' : '';
  }

  var JournalMixin = {
    data: function () {
      return { msg: '', msgType: 'ok', sort: { key: 'id', dir: 1 }, editing: null, draft: {} };
    },
    methods: {
      showMsg: function (text, type) {
        var self = this;
        self.msg = text;
        self.msgType = type || 'ok';
        clearTimeout(self._msgTimer);
        self._msgTimer = setTimeout(function () { self.msg = ''; }, 4000);
      },
      send: function (action, data, okText) {
        var self = this;
        return axios.post(api() + action, toFormData(data)).then(function (res) {
          self.load();
          if (res.data === true) {
            self.showMsg(okText, 'ok');
            return true;
          }
          self.showMsg('Не вдалося зберегти. Перевірте дані (можливо, такий ID уже зайнятий).', 'err');
          return false;
        }).catch(function () {
          self.showMsg('Помилка запиту до сервера.', 'err');
          return false;
        });
      },
      sortBy: function (key) {
        if (this.sort.key === key) this.sort.dir = -this.sort.dir;
        else this.sort = { key: key, dir: 1 };
      },
      sortClass: function (key) {
        return { active: this.sort.key === key };
      },
      arrow: function (key) {
        if (this.sort.key !== key) return '';
        return this.sort.dir === 1 ? '▲' : '▼';
      },
      sortRows: function (rows, valueOf) {
        var key = this.sort.key, dir = this.sort.dir;
        return rows.slice().sort(function (a, b) {
          var x = valueOf(a, key), y = valueOf(b, key);
          var cmp = typeof x === 'number'
            ? x - y
            : String(x).localeCompare(String(y), 'uk', { numeric: true, sensitivity: 'base' });
          return cmp !== 0 ? cmp * dir : Number(a.id) - Number(b.id);
        });
      },
      isEditing: function (row) { return this.editing === row.oid; },
      startEdit: function (row) { this.editing = row.oid; this.draft = Object.assign({}, row); },
      cancel: function () { this.editing = null; this.draft = {}; },
      saveRow: function () {
        var err = this.validate(this.draft);
        if (err) return this.showMsg(err, 'err');
        var self = this;
        this.submit(this.draft).then(function (ok) { if (ok) self.cancel(); });
      },
      removeRow: function (row) {
        if (!confirm('Видалити запис?')) return;
        this.send(this.endpoint, { delete: row.oid }, this.removedText);
      }
    }
  };

  var StudentsPage = {
    mixins: [JournalMixin],
    data: function () {
      return {
        list: [], groups: [],
        newItem: { name: '', group_id: '' },
        endpoint: 'students/actions', removedText: 'Студента видалено'
      };
    },
    computed: {
      rows: function () {
        var self = this;
        return this.sortRows(this.list, function (s, key) {
          if (key === 'name') return String(s.name || '');
          if (key === 'group') return self.groupName(s.group_id);
          return Number(s.id);
        });
      }
    },
    mounted: function () { this.load(); },
    methods: {
      load: function () {
        var self = this;
        axios.get(api() + 'students/getData').then(function (res) {
          self.list = withOid(res.data.students);
          self.groups = res.data.groups || [];
        });
      },
      groupName: function (id) {
        var g = this.groups.find(function (x) { return String(x.id) === String(id); });
        return g ? g.name : '';
      },
      add: function () {
        var self = this;
        this.send('students/addStudent', this.newItem, 'Студента додано').then(function (ok) {
          if (ok) self.newItem = { name: '', group_id: '' };
        });
      },
      validate: function (d) {
        return idError(this.list, d, Number(d.id))
          || (String(d.name || '').trim() ? '' : 'Введіть ім’я студента')
          || (d.group_id ? '' : 'Оберіть групу');
      },
      submit: function (d) {
        return this.send('students/actions',
          { update: d.oid, id: Number(d.id), name: d.name, group_id: d.group_id },
          'Дані студента збережено');
      }
    },
    template: '' +
      '<div class="page">' +
      '  <div class="page-head"><h1>Студенти</h1><span class="muted">{{ list.length }} записів</span></div>' +
      '  <div class="alert" :class="msgType" v-if="msg">{{ msg }}</div>' +
      '  <section class="card">' +
      '    <h2 class="card-title">Новий студент</h2>' +
      '    <form class="form-row" @submit.prevent="add">' +
      '      <label class="field"><span>ПІБ</span><input type="text" v-model="newItem.name" required></label>' +
      '      <label class="field"><span>Група</span>' +
      '        <select v-model="newItem.group_id" required>' +
      '          <option value="">Оберіть групу</option>' +
      '          <option v-for="g in groups" :key="g.id" :value="g.id">{{ g.name }}</option>' +
      '        </select>' +
      '      </label>' +
      '      <button class="btn primary" type="submit">Додати</button>' +
      '    </form>' +
      '    <p class="hint">ID присвоюється автоматично: найменший вільний номер.</p>' +
      '  </section>' +
      '  <section class="card table-wrap">' +
      '    <table class="tbl">' +
      '      <thead><tr>' +
      '        <th class="sortable" :class="sortClass(\'id\')" @click="sortBy(\'id\')">ID {{ arrow(\'id\') }}</th>' +
      '        <th class="sortable" :class="sortClass(\'name\')" @click="sortBy(\'name\')">ПІБ {{ arrow(\'name\') }}</th>' +
      '        <th class="sortable" :class="sortClass(\'group\')" @click="sortBy(\'group\')">Група {{ arrow(\'group\') }}</th>' +
      '        <th></th>' +
      '      </tr></thead>' +
      '      <tbody>' +
      '        <tr v-for="s in rows" :key="s.oid" :class="{editing: isEditing(s)}">' +
      '          <td class="num">' +
      '            <input v-if="isEditing(s)" class="narrow" type="number" min="1" step="1" v-model.number="draft.id">' +
      '            <span v-else>{{ s.id }}</span></td>' +
      '          <td class="wrap">' +
      '            <input v-if="isEditing(s)" type="text" v-model="draft.name">' +
      '            <span v-else>{{ s.name }}</span></td>' +
      '          <td>' +
      '            <select v-if="isEditing(s)" v-model="draft.group_id">' +
      '              <option v-for="g in groups" :key="g.id" :value="g.id">{{ g.name }}</option>' +
      '            </select>' +
      '            <span v-else>{{ groupName(s.group_id) }}</span></td>' +
      '          <td class="actions">' +
      '            <template v-if="isEditing(s)">' +
      '              <button class="btn primary" type="button" @click="saveRow">Зберегти</button>' +
      '              <button class="btn" type="button" @click="cancel">Скасувати</button>' +
      '            </template>' +
      '            <template v-else>' +
      '              <button class="btn" type="button" @click="startEdit(s)">Редагувати</button>' +
      '              <button class="btn danger" type="button" @click="removeRow(s)">Видалити</button>' +
      '            </template></td>' +
      '        </tr>' +
      '        <tr v-if="!list.length"><td colspan="4" class="empty">Студентів поки немає</td></tr>' +
      '      </tbody>' +
      '    </table>' +
      '  </section>' +
      '</div>'
  };

  var SubjectsPage = {
    mixins: [JournalMixin],
    data: function () {
      return { list: [], newItem: { name: '' }, endpoint: 'subjects/actions', removedText: 'Предмет видалено' };
    },
    computed: {
      rows: function () {
        return this.sortRows(this.list, function (sub, key) {
          if (key === 'name') return String(sub.name || '');
          return Number(sub.id);
        });
      }
    },
    mounted: function () { this.load(); },
    methods: {
      load: function () {
        var self = this;
        axios.get(api() + 'subjects/getData').then(function (res) {
          self.list = withOid(res.data.subjects);
        });
      },
      add: function () {
        var self = this;
        this.send('subjects/add', this.newItem, 'Предмет додано').then(function (ok) {
          if (ok) self.newItem = { name: '' };
        });
      },
      validate: function (d) {
        return idError(this.list, d, Number(d.id))
          || (String(d.name || '').trim() ? '' : 'Введіть назву предмета');
      },
      submit: function (d) {
        return this.send('subjects/actions', { update: d.oid, id: Number(d.id), name: d.name }, 'Дані предмета збережено');
      }
    },
    template: '' +
      '<div class="page">' +
      '  <div class="page-head"><h1>Предмети</h1><span class="muted">{{ list.length }} записів</span></div>' +
      '  <div class="alert" :class="msgType" v-if="msg">{{ msg }}</div>' +
      '  <section class="card">' +
      '    <h2 class="card-title">Новий предмет</h2>' +
      '    <form class="form-row" @submit.prevent="add">' +
      '      <label class="field"><span>Назва</span><input type="text" v-model="newItem.name" required></label>' +
      '      <button class="btn primary" type="submit">Додати</button>' +
      '    </form>' +
      '  </section>' +
      '  <section class="card table-wrap">' +
      '    <table class="tbl">' +
      '      <thead><tr>' +
      '        <th class="sortable" :class="sortClass(\'id\')" @click="sortBy(\'id\')">ID {{ arrow(\'id\') }}</th>' +
      '        <th class="sortable" :class="sortClass(\'name\')" @click="sortBy(\'name\')">Назва {{ arrow(\'name\') }}</th>' +
      '        <th></th>' +
      '      </tr></thead>' +
      '      <tbody>' +
      '        <tr v-for="sub in rows" :key="sub.oid" :class="{editing: isEditing(sub)}">' +
      '          <td class="num">' +
      '            <input v-if="isEditing(sub)" class="narrow" type="number" min="1" step="1" v-model.number="draft.id">' +
      '            <span v-else>{{ sub.id }}</span></td>' +
      '          <td class="wrap">' +
      '            <input v-if="isEditing(sub)" type="text" v-model="draft.name">' +
      '            <span v-else>{{ sub.name }}</span></td>' +
      '          <td class="actions">' +
      '            <template v-if="isEditing(sub)">' +
      '              <button class="btn primary" type="button" @click="saveRow">Зберегти</button>' +
      '              <button class="btn" type="button" @click="cancel">Скасувати</button>' +
      '            </template>' +
      '            <template v-else>' +
      '              <button class="btn" type="button" @click="startEdit(sub)">Редагувати</button>' +
      '              <button class="btn danger" type="button" @click="removeRow(sub)">Видалити</button>' +
      '            </template></td>' +
      '        </tr>' +
      '        <tr v-if="!list.length"><td colspan="3" class="empty">Предметів поки немає</td></tr>' +
      '      </tbody>' +
      '    </table>' +
      '  </section>' +
      '</div>'
  };

  var PerformancePage = {
    mixins: [JournalMixin],
    data: function () {
      return {
        list: [], students: [], subjects: [],
        newItem: { student_id: '', subject_id: '', grade: '' },
        endpoint: 'performance/actions', removedText: 'Запис видалено'
      };
    },
    computed: {
      rows: function () {
        var self = this;
        return this.sortRows(this.list, function (r, key) {
          if (key === 'student') return self.studentName(r.student_id);
          if (key === 'subject') return self.subjectName(r.subject_id);
          if (key === 'grade') return Number(r.grade);
          return Number(r.id);
        });
      }
    },
    mounted: function () { this.load(); },
    methods: {
      load: function () {
        var self = this;
        axios.get(api() + 'performance/getData').then(function (res) {
          self.list = withOid(res.data.records);
          self.students = res.data.students || [];
          self.subjects = res.data.subjects || [];
        });
      },
      studentName: function (id) {
        var s = this.students.find(function (x) { return String(x.id) === String(id); });
        return s ? s.name : '';
      },
      subjectName: function (id) {
        var s = this.subjects.find(function (x) { return String(x.id) === String(id); });
        return s ? s.name : '';
      },
      add: function () {
        var self = this;
        this.send('performance/add', this.newItem, 'Оцінку додано').then(function (ok) {
          if (ok) self.newItem = { student_id: '', subject_id: '', grade: '' };
        });
      },
      validate: function (d) {
        var text = String(d.grade == null ? '' : d.grade).trim();
        var grade = Number(text);
        return idError(this.list, d, Number(d.id))
          || (d.student_id ? '' : 'Оберіть студента')
          || (d.subject_id ? '' : 'Оберіть предмет')
          || (text !== '' && Number.isInteger(grade) && grade >= 0 && grade <= 100 ? '' : 'Оцінка має бути від 0 до 100');
      },
      submit: function (d) {
        return this.send('performance/actions',
          { update: d.oid, id: Number(d.id), student_id: d.student_id, subject_id: d.subject_id, grade: Number(d.grade) },
          'Оцінку збережено');
      }
    },
    template: '' +
      '<div class="page">' +
      '  <div class="page-head"><h1>Успішність</h1><span class="muted">{{ list.length }} записів</span></div>' +
      '  <div class="alert" :class="msgType" v-if="msg">{{ msg }}</div>' +
      '  <section class="card">' +
      '    <h2 class="card-title">Нова оцінка</h2>' +
      '    <form class="form-row" @submit.prevent="add">' +
      '      <label class="field"><span>Студент</span>' +
      '        <select v-model="newItem.student_id" required>' +
      '          <option value="">Оберіть студента</option>' +
      '          <option v-for="s in students" :key="s.id" :value="s.id">{{ s.name }}</option>' +
      '        </select></label>' +
      '      <label class="field"><span>Предмет</span>' +
      '        <select v-model="newItem.subject_id" required>' +
      '          <option value="">Оберіть предмет</option>' +
      '          <option v-for="sub in subjects" :key="sub.id" :value="sub.id">{{ sub.name }}</option>' +
      '        </select></label>' +
      '      <label class="field narrow"><span>Оцінка (0–100)</span>' +
      '        <input type="number" min="0" max="100" step="1" v-model="newItem.grade" required></label>' +
      '      <button class="btn primary" type="submit">Додати</button>' +
      '    </form>' +
      '  </section>' +
      '  <section class="card table-wrap">' +
      '    <table class="tbl">' +
      '      <thead><tr>' +
      '        <th class="sortable" :class="sortClass(\'id\')" @click="sortBy(\'id\')">ID {{ arrow(\'id\') }}</th>' +
      '        <th class="sortable" :class="sortClass(\'student\')" @click="sortBy(\'student\')">Студент {{ arrow(\'student\') }}</th>' +
      '        <th class="sortable" :class="sortClass(\'subject\')" @click="sortBy(\'subject\')">Предмет {{ arrow(\'subject\') }}</th>' +
      '        <th class="sortable" :class="sortClass(\'grade\')" @click="sortBy(\'grade\')">Оцінка {{ arrow(\'grade\') }}</th>' +
      '        <th></th>' +
      '      </tr></thead>' +
      '      <tbody>' +
      '        <tr v-for="r in rows" :key="r.oid" :class="{editing: isEditing(r)}">' +
      '          <td class="num">' +
      '            <input v-if="isEditing(r)" class="narrow" type="number" min="1" step="1" v-model.number="draft.id">' +
      '            <span v-else>{{ r.id }}</span></td>' +
      '          <td class="wrap">' +
      '            <select v-if="isEditing(r)" v-model="draft.student_id">' +
      '              <option v-for="s in students" :key="s.id" :value="s.id">{{ s.name }}</option>' +
      '            </select>' +
      '            <span v-else>{{ studentName(r.student_id) }}</span></td>' +
      '          <td class="wrap">' +
      '            <select v-if="isEditing(r)" v-model="draft.subject_id">' +
      '              <option v-for="sub in subjects" :key="sub.id" :value="sub.id">{{ sub.name }}</option>' +
      '            </select>' +
      '            <span v-else>{{ subjectName(r.subject_id) }}</span></td>' +
      '          <td>' +
      '            <input v-if="isEditing(r)" class="narrow" type="number" min="0" max="100" step="1" v-model="draft.grade">' +
      '            <span v-else>{{ r.grade }}</span></td>' +
      '          <td class="actions">' +
      '            <template v-if="isEditing(r)">' +
      '              <button class="btn primary" type="button" @click="saveRow">Зберегти</button>' +
      '              <button class="btn" type="button" @click="cancel">Скасувати</button>' +
      '            </template>' +
      '            <template v-else>' +
      '              <button class="btn" type="button" @click="startEdit(r)">Редагувати</button>' +
      '              <button class="btn danger" type="button" @click="removeRow(r)">Видалити</button>' +
      '            </template></td>' +
      '        </tr>' +
      '        <tr v-if="!list.length"><td colspan="5" class="empty">Оцінок поки немає</td></tr>' +
      '      </tbody>' +
      '    </table>' +
      '  </section>' +
      '</div>'
  };

  window.JournalPages = { students: StudentsPage, subjects: SubjectsPage, performance: PerformancePage };
})();
