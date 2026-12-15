import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Send, CheckCircle2, MessageCircle, Monitor, Building2, MapPin, BookOpen, Layers, AlertCircle, RefreshCw } from 'lucide-react';
import api from '../api';

const initial = {
  student_name: '',
  mobile: '',
  email: '',
  college_name: '',
  degree: '',
  year_of_study: '',
  category_id: '',
  category_key: '',
  category_name: '',
  department_id: '',
  department_name: '',
  course_id: '',
  course_name: '',
  training_mode: '',
  preferred_duration_type: '',
  preferred_duration_value: '',
  preferred_start_date: '',
  message: '',
};

const weekOptions = [1, 2, 3, 4, 6, 8, 12];
const monthOptions = [1, 2, 3, 4, 5, 6, 9, 12];

function categoryKeyFromName(name) {
  const value = String(name || '').toLowerCase();
  if (value.includes('arts')) return 'arts-science';
  if (value.includes('engineering')) return 'engineering';
  return '';
}

export default function EnquiryForm({
  courseId = null,
  courseName = '',
  departmentId = null,
  departmentName = '',
  categoryId = null,
  categoryName = '',
  courseMode = 'both', // 'both' | 'online' | 'offline'
  lockedCourse = false,
  generalMode = false,
  settings,
  compact = false,
}) {
  const [searchParams] = useSearchParams();
  const presetCourse = courseName || searchParams.get('course') || '';
  const presetDept = departmentName || searchParams.get('department') || '';
  const presetCategoryName = categoryName || searchParams.get('category') || '';
  const presetCategoryKey = categoryId
    ? (Number(categoryId) === 2 ? 'arts-science' : Number(categoryId) === 1 ? 'engineering' : '')
    : (categoryKeyFromName(presetCategoryName) || searchParams.get('categoryKey') || '');

  const [form, setForm] = useState({
    ...initial,
    course_id: courseId || '',
    course_name: presetCourse,
    department_id: departmentId || '',
    department_name: presetDept,
    category_id: categoryId || '',
    category_key: presetCategoryKey,
    category_name: presetCategoryName,
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState({ type: '', msg: '', ref: '' });
  const [submitting, setSubmitting] = useState(false);

  const [categories, setCategories] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [catalog, setCatalog] = useState({
    categories: { loading: false, error: '', loaded: false },
    departments: { loading: false, error: '', loaded: false },
    courses: { loading: false, error: '', loaded: false },
  });

  const loadCategories = useCallback(async () => {
    if (!generalMode || lockedCourse) return;
    setCatalog((s) => ({ ...s, categories: { loading: true, error: '', loaded: false } }));
    try {
      const { data } = await api.get('/categories');
      setCategories(Array.isArray(data) ? data : []);
      setCatalog((s) => ({ ...s, categories: { loading: false, error: '', loaded: true } }));
    } catch (err) {
      setCatalog((s) => ({ ...s, categories: { loading: false, error: err.response?.data?.message || 'Unable to load categories.', loaded: false } }));
    }
  }, [generalMode, lockedCourse]);

  useEffect(() => { loadCategories(); }, [loadCategories]);

  // Keep locked course context when props arrive after the first render.
  useEffect(() => {
    if (!lockedCourse) return;
    const key = categoryKeyFromName(categoryName) || presetCategoryKey;
    setForm((f) => ({
      ...f,
      course_id: courseId || f.course_id,
      course_name: courseName || f.course_name,
      department_id: departmentId || f.department_id,
      department_name: departmentName || f.department_name,
      category_id: categoryId || f.category_id,
      category_key: key || f.category_key,
      category_name: categoryName || f.category_name,
    }));
  }, [lockedCourse, courseId, courseName, departmentId, departmentName, categoryId, categoryName, presetCategoryKey]);

  // Resolve a URL-preset category key to the real category row from the API.
  useEffect(() => {
    if (!generalMode || lockedCourse || !presetCategoryKey || !categories.length) return;
    const found = categories.find((c) => c.key === presetCategoryKey);
    if (!found) return;
    setForm((f) => (
      f.category_id === found.id && f.category_key === found.key && f.category_name === found.name
        ? f
        : { ...f, category_id: found.id, category_key: found.key, category_name: found.name }
    ));
  }, [generalMode, lockedCourse, presetCategoryKey, categories]);

  // DEPENDENT LOAD: departments by selected category ID/key.
  const loadDepartments = useCallback(async (categoryKeyValue, categoryIdValue) => {
    if (!generalMode || lockedCourse || !categoryKeyValue) return;
    setCatalog((s) => ({ ...s, departments: { loading: true, error: '', loaded: false } }));
    setDepartments([]);
    try {
      const params = categoryIdValue ? { category_id: categoryIdValue } : { category: categoryKeyValue };
      const { data } = await api.get('/departments', { params });
      const rows = Array.isArray(data) ? data : [];
      setDepartments(rows);
      setCatalog((s) => ({ ...s, departments: { loading: false, error: '', loaded: true } }));
    } catch (err) {
      setCatalog((s) => ({ ...s, departments: { loading: false, error: err.response?.data?.message || 'Unable to load departments.', loaded: false } }));
    }
  }, [generalMode, lockedCourse]);

  useEffect(() => {
    if (!generalMode || lockedCourse) return;
    if (!form.category_key) {
      setDepartments([]);
      setCourses([]);
      setCatalog((s) => ({ ...s, departments: { loading: false, error: '', loaded: false }, courses: { loading: false, error: '', loaded: false } }));
      return;
    }
    loadDepartments(form.category_key, form.category_id);
  }, [form.category_key, form.category_id, generalMode, lockedCourse, loadDepartments]);

  // DEPENDENT LOAD: courses by selected department ID.
  const loadCourses = useCallback(async (departmentIdValue) => {
    if (!generalMode || lockedCourse || !departmentIdValue) return;
    setCatalog((s) => ({ ...s, courses: { loading: true, error: '', loaded: false } }));
    setCourses([]);
    try {
      const { data } = await api.get('/courses', {
        params: { department_id: departmentIdValue, include_unavailable: 0 },
      });
      const rows = Array.isArray(data) ? data : [];
      setCourses(rows);
      setCatalog((s) => ({ ...s, courses: { loading: false, error: '', loaded: true } }));
    } catch (err) {
      setCatalog((s) => ({ ...s, courses: { loading: false, error: err.response?.data?.message || 'Unable to load courses.', loaded: false } }));
    }
  }, [generalMode, lockedCourse]);

  useEffect(() => {
    if (!generalMode || lockedCourse) return;
    if (!form.department_id) {
      setCourses([]);
      setCatalog((s) => ({ ...s, courses: { loading: false, error: '', loaded: false } }));
      return;
    }
    loadCourses(form.department_id);
  }, [form.department_id, generalMode, lockedCourse, loadCourses]);

  const resolvedDepartments = useMemo(() => {
    if (lockedCourse || !generalMode) return departments;
    if (!form.category_key) return [];
    return departments.filter((d) => {
      const rowKey = d.category_id ? (Number(d.category_id) === 1 ? 'engineering' : Number(d.category_id) === 2 ? 'arts-science' : '') : d.category;
      return rowKey === form.category_key;
    });
  }, [departments, form.category_key, generalMode, lockedCourse]);

  const resolvedCourses = useMemo(() => {
    if (lockedCourse || !generalMode) return courses;
    if (!form.department_id) return [];
    return courses.filter((c) => String(c.department_id) === String(form.department_id));
  }, [courses, form.department_id, generalMode, lockedCourse]);

  const onChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
    if (errors[name]) setErrors((er) => ({ ...er, [name]: '' }));
  };

  // CASCADE: category change clears department and course, including stale IDs.
  const onCategoryChange = (categoryIdValue) => {
    const found = categories.find((c) => String(c.id) === String(categoryIdValue));
    setForm((f) => ({
      ...f,
      category_id: found ? found.id : '',
      category_key: found ? found.key : '',
      category_name: found ? found.name : '',
      department_id: '',
      department_name: '',
      course_id: '',
      course_name: '',
    }));
    setErrors((er) => ({ ...er, category_name: '', department_name: '', course_name: '' }));
  };

  // CASCADE: department change clears the course from any previous department.
  const onDepartmentChange = (departmentIdValue) => {
    const dep = resolvedDepartments.find((d) => String(d.id) === String(departmentIdValue));
    setForm((f) => ({
      ...f,
      department_id: dep ? dep.id : '',
      department_name: dep ? dep.name : '',
      course_id: '',
      course_name: '',
    }));
    setErrors((er) => ({ ...er, department_name: '', course_name: '' }));
  };

  const onCourseChange = (courseIdValue) => {
    const c = resolvedCourses.find((x) => String(x.id) === String(courseIdValue));
    setForm((f) => ({
      ...f,
      course_id: c ? c.id : '',
      course_name: c ? c.name : '',
    }));
    if (errors.course_name) setErrors((er) => ({ ...er, course_name: '' }));
  };

  const setMode = (mode) => {
    setForm((f) => ({ ...f, training_mode: mode }));
    if (errors.training_mode) setErrors((er) => ({ ...er, training_mode: '' }));
  };

  const setDurationType = (type) => {
    setForm((f) => ({ ...f, preferred_duration_type: type, preferred_duration_value: '' }));
    if (errors.preferred_duration_type || errors.preferred_duration_value) {
      setErrors((er) => ({ ...er, preferred_duration_type: '', preferred_duration_value: '' }));
    }
  };

  const validate = () => {
    const e = {};
    if (!form.student_name.trim()) e.student_name = 'Student name is required';
    if (!form.mobile.trim()) e.mobile = 'Mobile number is required';
    else if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) e.mobile = 'Enter a valid 10-digit mobile number';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = 'Enter a valid email address';
    if (!form.college_name.trim()) e.college_name = 'College name is required';
    if (!form.degree.trim()) e.degree = 'Degree is required';
    if (!form.year_of_study.trim()) e.year_of_study = 'Year of study is required';
    if (!form.category_name.trim()) e.category_name = 'Please select a category';
    if (!form.department_name.trim()) e.department_name = 'Please select a department';
    if (!form.course_name.trim()) e.course_name = 'Please select a course';
    if (generalMode && !lockedCourse) {
      const selectedCourse = resolvedCourses.find((c) => String(c.id) === String(form.course_id));
      if (form.course_id && (!selectedCourse || String(selectedCourse.department_id) !== String(form.department_id))) {
        e.course_name = 'Selected course does not belong to the selected department. Please select again.';
      }
    }
    if (!form.training_mode) e.training_mode = 'Please select a training mode';
    if (!form.preferred_duration_type) e.preferred_duration_type = 'Please select duration type';
    if (!form.preferred_duration_value) e.preferred_duration_value = 'Please select preferred duration';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const resetForm = () => {
    setForm({
      ...initial,
      course_id: lockedCourse ? (courseId || '') : '',
      course_name: lockedCourse ? (courseName || presetCourse || '') : '',
      department_id: lockedCourse ? (departmentId || '') : '',
      department_name: lockedCourse ? (departmentName || presetDept || '') : '',
      category_id: lockedCourse ? (categoryId || '') : '',
      category_key: lockedCourse ? (presetCategoryKey || '') : '',
      category_name: lockedCourse ? (categoryName || presetCategoryName || '') : '',
    });
    setCourses([]);
    if (generalMode && !lockedCourse) {
      setDepartments([]);
      loadCategories();
    }
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus({ type: '', msg: '', ref: '' });
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        course_id: form.course_id || null,
        department_id: form.department_id || null,
        category_id: form.category_id || null,
        preferred_duration_value: form.preferred_duration_value ? Number(form.preferred_duration_value) : null,
        preferred_start_date: form.preferred_start_date || null,
      };
      const { data } = await api.post('/public/enquiries', payload);
      setStatus({
        type: 'success',
        msg: 'Thank you for your interest in S3 Academy! Our team will contact you soon.',
        ref: data.enquiry_reference || '',
      });
      resetForm();
    } catch (err) {
      const ref = err.response?.data?.enquiry_reference;
      setStatus({
        type: err.response?.status === 409 ? 'success' : 'error',
        msg: err.response?.data?.message || 'Something went wrong. Please try again.',
        ref: ref || '',
      });
      if (err.response?.status === 409) resetForm();
    } finally {
      setSubmitting(false);
    }
  };

  const whatsapp = settings?.whatsapp || settings?.phone || '';
  const waLink = whatsapp
    ? `https://wa.me/${whatsapp.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi S3 Academy, I would like to enquire about ${form.course_name || 'your courses'}.`)}`
    : '';

  const selectedCourseObj = useMemo(() => (
    lockedCourse
      ? null
      : [...courses, ...resolvedCourses].find((c) => String(c.id) === String(form.course_id))
  ), [courses, resolvedCourses, form.course_id, lockedCourse]);
  const effectiveCourseMode = selectedCourseObj
    ? ((Number(selectedCourseObj.online_available) && Number(selectedCourseObj.offline_available)) ? 'both' : Number(selectedCourseObj.online_available) ? 'online' : 'offline')
    : courseMode;
  const onlineEnabled = effectiveCourseMode !== 'offline';
  const offlineEnabled = effectiveCourseMode !== 'online';
  const durationOptions = form.preferred_duration_type === 'months' ? monthOptions : weekOptions;

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      {status.msg && (
        <div className={`rounded-lg px-4 py-3 text-sm border ${status.type === 'success' ? 'bg-[#F2FAF2] text-[#2E6B2E] border-[#D7ECD7]' : 'bg-[#FFF5F5] text-[#B33A3A] border-[#F2DADA]'}`}>
          <div className="flex items-start gap-3">
            {status.type === 'success' && <CheckCircle2 size={18} className="mt-0.5 shrink-0" />}
            <div>
              <p>{status.msg}</p>
              {status.ref && <p className="mt-1 font-semibold">Enquiry Reference: <span className="text-primary">{status.ref}</span></p>}
            </div>
          </div>
        </div>
      )}

      {/* Course Information */}
      <div className="rounded-xl border border-line bg-[#FFFCF9] p-4 sm:p-5">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-3">Course Information</p>

        {lockedCourse ? (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <InfoCard icon={Layers} label="Selected Category" value={form.category_name || '—'} />
            <InfoCard icon={Building2} label="Selected Department" value={form.department_name || '—'} />
            <InfoCard icon={BookOpen} label="Selected Course" value={form.course_name || '—'} />
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="input-label">Category *</label>
              <select className="input-field" value={form.category_id} onChange={(e) => onCategoryChange(e.target.value)} disabled={catalog.categories.loading}>
                <option value="">{catalog.categories.loading ? 'Loading categories...' : 'Select category'}</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              {catalog.categories.error && <HelperError message={catalog.categories.error} onRetry={loadCategories} />}
              {errors.category_name && <p className="text-xs text-red-600 mt-1">{errors.category_name}</p>}
            </div>

            <div>
              <label className="input-label">Department *</label>
              <select
                className="input-field"
                value={form.department_id}
                onChange={(e) => onDepartmentChange(e.target.value)}
                disabled={!form.category_id || catalog.departments.loading || !!catalog.departments.error}
              >
                <option value="">
                  {!form.category_id ? 'Select category first' : catalog.departments.loading ? 'Loading departments...' : 'Select department'}
                </option>
                {resolvedDepartments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
              {catalog.departments.loading && <LoadingLine text="Loading departments..." />}
              {catalog.departments.error && <HelperError message={catalog.departments.error} onRetry={() => loadDepartments(form.category_key, form.category_id)} />}
              {!catalog.departments.loading && !catalog.departments.error && form.category_id && catalog.departments.loaded && resolvedDepartments.length === 0 && (
                <p className="text-xs text-muted mt-1">No departments are available in this category. Please contact S3 Academy.</p>
              )}
              {errors.department_name && <p className="text-xs text-red-600 mt-1">{errors.department_name}</p>}
            </div>

            <div>
              <label className="input-label">Interested Course *</label>
              <select
                className="input-field"
                value={form.course_id}
                onChange={(e) => onCourseChange(e.target.value)}
                disabled={!form.department_id || catalog.courses.loading || !!catalog.courses.error}
              >
                <option value="">
                  {!form.department_id ? 'Select department first' : catalog.courses.loading ? 'Loading courses...' : 'Select course'}
                </option>
                {resolvedCourses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              {catalog.courses.loading && <LoadingLine text="Loading courses..." />}
              {catalog.courses.error && <HelperError message={catalog.courses.error} onRetry={() => loadCourses(form.department_id)} />}
              {!catalog.courses.loading && !catalog.courses.error && form.department_id && catalog.courses.loaded && resolvedCourses.length === 0 && (
                <p className="text-xs text-muted mt-1">No courses are available for this department. Please choose another department.</p>
              )}
              {errors.course_name && <p className="text-xs text-red-600 mt-1">{errors.course_name}</p>}
            </div>
          </div>
        )}
      </div>

      <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        <Field label="Student Full Name *" name="student_name" value={form.student_name} onChange={onChange} error={errors.student_name} placeholder="Your full name" />
        <Field label="Mobile Number *" name="mobile" value={form.mobile} onChange={onChange} error={errors.mobile} placeholder="10-digit mobile number" />
        <Field label="Email Address *" name="email" type="email" value={form.email} onChange={onChange} error={errors.email} placeholder="you@example.com" />
        <Field label="College Name *" name="college_name" value={form.college_name} onChange={onChange} error={errors.college_name} placeholder="Your college name" />
        <Field label="Degree *" name="degree" value={form.degree} onChange={onChange} error={errors.degree} placeholder="e.g. B.E, B.Sc, BCA" />
        <div>
          <label className="input-label">Year of Study *</label>
          <select name="year_of_study" value={form.year_of_study} onChange={onChange} className="input-field">
            <option value="">Select year</option>
            <option value="1st Year">1st Year</option>
            <option value="2nd Year">2nd Year</option>
            <option value="3rd Year">3rd Year</option>
            <option value="4th Year">4th Year</option>
            <option value="Final Year">Final Year</option>
            <option value="Passed Out">Passed Out</option>
          </select>
          {errors.year_of_study && <p className="text-xs text-red-600 mt-1">{errors.year_of_study}</p>}
        </div>
      </div>

      <div>
        <label className="input-label">Which training mode would you prefer? *</label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
          <ModeCard active={form.training_mode === 'Online'} disabled={!onlineEnabled} onClick={() => onlineEnabled && setMode('Online')} icon={Monitor} title="Online Classes" desc="Learn from anywhere with live/guided online sessions." />
          <ModeCard active={form.training_mode === 'Offline'} disabled={!offlineEnabled} onClick={() => offlineEnabled && setMode('Offline')} icon={Building2} title="Offline Classes" desc="Attend practical sessions at S3 Academy." />
        </div>
        {errors.training_mode && <p className="text-xs text-red-600 mt-1">{errors.training_mode}</p>}
        {form.training_mode === 'Offline' && (
          <div className="mt-3 flex items-start gap-2 rounded-lg bg-primary-light border border-[#F5E0CC] px-4 py-3 text-sm text-ink">
            <MapPin size={16} className="text-primary mt-0.5 shrink-0" />
            <span><span className="font-semibold">Academy Location:</span> S3 Academy, Madurai.</span>
          </div>
        )}
      </div>

      <div>
        <label className="input-label">How long would you prefer the training? *</label>
        <div className="grid grid-cols-2 gap-3 mt-1">
          <button type="button" onClick={() => setDurationType('weeks')} className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${form.preferred_duration_type === 'weeks' ? 'border-primary bg-primary-light text-primary shadow-[0_0_0_1px_#F47B20]' : 'border-line bg-white text-ink hover:border-primary/40'}`}>Weeks</button>
          <button type="button" onClick={() => setDurationType('months')} className={`rounded-xl border px-4 py-3 text-sm font-semibold transition-all ${form.preferred_duration_type === 'months' ? 'border-primary bg-primary-light text-primary shadow-[0_0_0_1px_#F47B20]' : 'border-line bg-white text-ink hover:border-primary/40'}`}>Months</button>
        </div>
        {errors.preferred_duration_type && <p className="text-xs text-red-600 mt-1">{errors.preferred_duration_type}</p>}
        {form.preferred_duration_type && (
          <div className="mt-3">
            <label className="input-label">Select Duration ({form.preferred_duration_type === 'months' ? 'Months' : 'Weeks'}) *</label>
            <select name="preferred_duration_value" value={form.preferred_duration_value} onChange={onChange} className="input-field">
              <option value="">Select {form.preferred_duration_type === 'months' ? 'months' : 'weeks'}</option>
              {durationOptions.map((n) => (
                <option key={n} value={n}>{n} {form.preferred_duration_type === 'months' ? (n === 1 ? 'Month' : 'Months') : (n === 1 ? 'Week' : 'Weeks')}</option>
              ))}
            </select>
            {errors.preferred_duration_value && <p className="text-xs text-red-600 mt-1">{errors.preferred_duration_value}</p>}
            <p className="text-[11px] text-muted mt-1.5">This is your preferred training duration (not the fixed course duration).</p>
          </div>
        )}
      </div>

      <div className={`grid gap-4 ${compact ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2'}`}>
        <div>
          <label className="input-label">Preferred Starting Date (Optional)</label>
          <input type="date" name="preferred_start_date" value={form.preferred_start_date} onChange={onChange} className="input-field" />
        </div>
        <div>
          <label className="input-label">Message (Optional)</label>
          <textarea name="message" value={form.message} onChange={onChange} rows={compact ? 3 : 2} className="input-field resize-none" placeholder="Any questions or preferred timing (optional)" />
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 pt-2">
        <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-70 disabled:cursor-not-allowed">
          {submitting ? 'Submitting...' : 'Submit Enquiry'} <Send size={16} />
        </button>
        {waLink && (
          <a href={waLink} target="_blank" rel="noreferrer" className="btn-outline">
            <MessageCircle size={16} className="text-primary" /> WhatsApp Enquiry
          </a>
        )}
      </div>
      <p className="text-[11px] text-muted">By submitting, you are sending an enquiry to S3 Academy. This is not an enrollment confirmation.</p>
    </form>
  );
}

function Field({ label, name, value, onChange, error, placeholder, type = 'text', readOnly = false }) {
  return (
    <div>
      <label className="input-label" htmlFor={name}>{label}</label>
      <input id={name} name={name} type={type} value={value} onChange={onChange} placeholder={placeholder} readOnly={readOnly} className={`input-field ${readOnly ? 'bg-[#FAFAFA] text-muted' : ''}`} />
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}

function InfoCard({ icon: Icon, label, value }) {
  return (
    <div className="rounded-lg border border-[#F3E2D2] bg-white px-4 py-3">
      <div className="flex items-start gap-3">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-primary-light text-primary shrink-0">
          <Icon size={15} />
        </span>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">{label}</p>
          <p className="text-sm font-semibold text-ink mt-0.5 break-words">{value}</p>
        </div>
      </div>
    </div>
  );
}

function ModeCard({ active, disabled, onClick, icon: Icon, title, desc }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`text-left rounded-xl border p-4 transition-all ${
        active
          ? 'border-primary bg-primary-light shadow-[0_0_0_1px_#F47B20]'
          : disabled
          ? 'border-line bg-[#FAFAFA] opacity-60 cursor-not-allowed'
          : 'border-line bg-white hover:border-primary/40 hover:bg-[#FFFBF7]'
      }`}
    >
      <div className="flex items-start gap-3">
        <span className={`inline-flex h-10 w-10 items-center justify-center rounded-lg shrink-0 ${active ? 'bg-primary text-white' : 'bg-primary-light text-primary'}`}>
          <Icon size={18} />
        </span>
        <div>
          <p className={`font-semibold text-sm ${active ? 'text-primary' : 'text-ink'}`}>{title}</p>
          <p className="text-xs text-muted mt-1 leading-relaxed">{desc}</p>
        </div>
      </div>
    </button>
  );
}

function LoadingLine({ text }) {
  return <p className="text-[11px] text-muted mt-1">{text}</p>;
}

function HelperError({ message, onRetry }) {
  return (
    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-[#B33A3A]">
      <AlertCircle size={12} />
      <span>{message}</span>
      <button type="button" onClick={onRetry} className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
        <RefreshCw size={11} /> Retry
      </button>
    </div>
  );
}
