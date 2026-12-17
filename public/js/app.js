(function () {
  'use strict';

  // Delete confirmation modal: point the form at the selected student.
  var modal = document.getElementById('deleteModal');
  if (modal) {
    modal.addEventListener('show.bs.modal', function (event) {
      var trigger = event.relatedTarget;
      if (!trigger) return;
      document.getElementById('deleteModalForm').setAttribute('action', trigger.getAttribute('data-delete-url'));
      document.getElementById('deleteModalName').textContent = trigger.getAttribute('data-delete-name');
    });
  }

  // Apply the course filter as soon as it changes.
  var course = document.getElementById('course');
  var filterForm = document.getElementById('filterForm');
  if (course && filterForm) {
    course.addEventListener('change', function () { filterForm.submit(); });
  }

  // Client-side validation for the student form (mirrors the server rules).
  var form = document.getElementById('studentForm');
  if (!form) return;

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var rules = {
    name: function (v) {
      if (!v) return 'Name is required.';
      if (v.length > 100) return 'Name must be 100 characters or fewer.';
      return '';
    },
    email: function (v) {
      if (!v) return 'Email is required.';
      if (!EMAIL_RE.test(v)) return 'Enter a valid email address.';
      return '';
    },
    course: function (v) {
      if (!v) return 'Course is required.';
      if (v.length > 100) return 'Course must be 100 characters or fewer.';
      return '';
    },
    marks: function (v) {
      if (v === '') return 'Marks are required.';
      var n = Number(v);
      if (!isFinite(n)) return 'Marks must be a number.';
      if (n < 0 || n > 100) return 'Marks must be between 0 and 100.';
      return '';
    }
  };

  function check(input) {
    var message = rules[input.name](input.value.trim());
    var feedback = input.parentNode.querySelector('.invalid-feedback');
    input.classList.toggle('is-invalid', message !== '');
    if (feedback) feedback.textContent = message;
    return message === '';
  }

  var inputs = Array.prototype.slice.call(form.querySelectorAll('input[name]'));
  inputs.forEach(function (input) {
    input.addEventListener('blur', function () { check(input); });
    input.addEventListener('input', function () {
      if (input.classList.contains('is-invalid')) check(input);
    });
  });

  form.addEventListener('submit', function (event) {
    var valid = true;
    var firstInvalid = null;
    inputs.forEach(function (input) {
      if (!check(input)) {
        valid = false;
        if (!firstInvalid) firstInvalid = input;
      }
    });
    if (!valid) {
      event.preventDefault();
      firstInvalid.focus();
    }
  });
})();
