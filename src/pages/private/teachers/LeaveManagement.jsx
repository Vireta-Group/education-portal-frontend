import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Plus, XCircle, X, Loader2, CheckCircle2, Ban, Pencil, Trash2 } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'sonner';
import { Button } from '../../../components/ui/Button';
import { FormField } from '../../../components/common/FormField';
import { Input } from '../../../components/ui/Input';
import { StatusBadge } from '../../../components/ui/StatusBadge';
import { fetchTeachers } from '../../../store/slices/teacher-management/teacherSlice';
import { fetchAcademicYears } from '../../../store/slices/Academic-Management/academicYearSlice';
import {
  fetchLeaveTypes,
  createLeaveType,
  updateLeaveType,
  deleteLeaveType,
  fetchLeaveBalances,
  createLeaveBalance,
  fetchLeaveApplications,
  applyForLeave,
  reviewLeaveApplication,
  cancelLeaveApplication,
  clearLeaveError,
  clearLeaveMessage,
} from '../../../store/slices/teacher-management/teacherLeaveSlice';

const selectCls =
  'flex h-9 w-full rounded-md border border-slate-200 bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950 dark:border-slate-800 dark:focus-visible:ring-slate-300';
const textareaCls =
  'flex w-full rounded-md border border-slate-200 bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-slate-950 dark:border-slate-800 dark:focus-visible:ring-slate-300';
const checkboxCls =
  'mt-1 h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-950 dark:border-slate-700 dark:bg-slate-900';

const capitalize = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, ' ') : '');
const fmtDate = (d) => (d ? d.slice(0, 10) : '—');

// API expects date-time; combine the picked date with the HH:mm time value
const toDateTime = (date, time) => {
  if (!time) return null;
  return date ? `${date} ${time}:00` : `${time}:00`;
};

const statusVariant = (s) =>
  s === 'approved'
    ? 'active'
    : s === 'rejected'
    ? 'destructive'
    : s === 'cancelled'
    ? 'inactive'
    : 'pending';

const Modal = ({ open, title, onClose, children }) => {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

const td = 'px-4 py-2.5 text-sm text-slate-600 dark:text-slate-300';

// ------------------------------------ Leave Types Tab ------------------------------------
const emptyTypeForm = {
  leave_type_name: '',
  leave_type_name_bn: '',
  default_days: '',
  description: '',
  is_paid: true,
  is_active: true,
};

const LeaveTypesTab = () => {
  const dispatch = useDispatch();
  const { leaveTypes, loading } = useSelector((s) => s.teacherLeave);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyTypeForm);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    dispatch(fetchLeaveTypes());
  }, [dispatch]);

  const handleInput = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const openEdit = (t) => {
    setEditing(t);
    setForm({
      leave_type_name: t.leave_type_name || '',
      leave_type_name_bn: t.leave_type_name_bn || '',
      default_days: t.default_days ?? '',
      description: t.description || '',
      is_paid: !!t.is_paid,
      is_active: !!t.is_active,
    });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const payload = {
      leave_type_name: form.leave_type_name,
      default_days: Number(form.default_days),
      leave_type_name_bn: form.leave_type_name_bn || null,
      description: form.description || null,
      is_paid: form.is_paid,
      is_active: form.is_active,
    };
    const result = await dispatch(createLeaveType(payload));
    if (result.meta.requestStatus === 'fulfilled') {
      setForm(emptyTypeForm);
      setShowForm(false);
      dispatch(fetchLeaveTypes());
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const payload = {
      leave_type_name: form.leave_type_name,
      default_days: Number(form.default_days),
      leave_type_name_bn: form.leave_type_name_bn || null,
      description: form.description || null,
      is_paid: form.is_paid,
      is_active: form.is_active,
    };
    const result = await dispatch(updateLeaveType({ id: editing.id, data: payload }));
    if (result.meta.requestStatus === 'fulfilled') {
      setEditing(null);
      dispatch(fetchLeaveTypes());
    }
  };

  const handleDelete = async () => {
    const result = await dispatch(deleteLeaveType(deleting.id));
    if (result.meta.requestStatus === 'fulfilled') {
      setDeleting(null);
      dispatch(fetchLeaveTypes());
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <Button onClick={() => setShowForm((s) => !s)}>
          {showForm ? <XCircle className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
          {showForm ? 'Cancel' : 'Add Leave Type'}
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField label="Leave Type Name" name="leave_type_name" required>
              <Input name="leave_type_name" value={form.leave_type_name} onChange={handleInput} maxLength={100} required />
            </FormField>
            <FormField label="Name (Bangla)" name="leave_type_name_bn">
              <Input name="leave_type_name_bn" value={form.leave_type_name_bn} onChange={handleInput} maxLength={200} />
            </FormField>
            <FormField label="Default Days" name="default_days" required helperText="1 to 365">
              <Input name="default_days" type="number" min={1} max={365} value={form.default_days} onChange={handleInput} required />
            </FormField>
          </div>
          <FormField label="Description" name="description">
            <textarea name="description" value={form.description} onChange={handleInput} rows={2} className={textareaCls} />
          </FormField>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input type="checkbox" name="is_paid" checked={form.is_paid} onChange={handleInput} className={checkboxCls} />
              Paid leave
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input type="checkbox" name="is_active" checked={form.is_active} onChange={handleInput} className={checkboxCls} />
              Active
            </label>
          </div>
          <div className="flex justify-end">
            <Button type="submit" isLoading={loading}>Save Leave Type</Button>
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Name (BN)</th>
                <th className="px-4 py-3 font-semibold">Default Days</th>
                <th className="px-4 py-3 font-semibold">Paid</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && leaveTypes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-500">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                  </td>
                </tr>
              ) : leaveTypes.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-slate-500">No leave types found.</td>
                </tr>
              ) : (
                leaveTypes.map((t) => (
                  <tr key={t.id} className="border-b border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-200">{t.leave_type_name}</td>
                    <td className={td}>{t.leave_type_name_bn || '—'}</td>
                    <td className={td}>{t.default_days}</td>
                    <td className={td}>
                      <StatusBadge status={t.is_paid ? 'active' : 'inactive'}>{t.is_paid ? 'Paid' : 'Unpaid'}</StatusBadge>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={t.is_active ? 'active' : 'inactive'}>{t.is_active ? 'Active' : 'Inactive'}</StatusBadge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => openEdit(t)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors"
                          title="Edit"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          onClick={() => setDeleting(t)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                          title="Delete"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={!!editing} title="Edit Leave Type" onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField label="Leave Type Name" name="edit_type_name" required>
                <Input name="leave_type_name" value={form.leave_type_name} onChange={handleInput} maxLength={100} required />
              </FormField>
              <FormField label="Name (Bangla)" name="edit_type_name_bn">
                <Input name="leave_type_name_bn" value={form.leave_type_name_bn} onChange={handleInput} maxLength={200} />
              </FormField>
              <FormField label="Default Days" name="edit_default_days" required helperText="1 to 365">
                <Input name="default_days" type="number" min={1} max={365} value={form.default_days} onChange={handleInput} required />
              </FormField>
            </div>
            <FormField label="Description" name="edit_description">
              <textarea name="description" value={form.description} onChange={handleInput} rows={2} className={textareaCls} />
            </FormField>
            <div className="flex gap-6">
              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input type="checkbox" name="is_paid" checked={form.is_paid} onChange={handleInput} className={checkboxCls} />
                Paid leave
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                <input type="checkbox" name="is_active" checked={form.is_active} onChange={handleInput} className={checkboxCls} />
                Active
              </label>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              <Button type="submit" isLoading={loading}>Update Leave Type</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!deleting} title="Delete Leave Type" onClose={() => setDeleting(null)}>
        {deleting && (
          <div className="space-y-4">
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Are you sure you want to delete <span className="font-semibold text-slate-900 dark:text-white">{deleting.leave_type_name}</span>?
              This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setDeleting(null)}>Cancel</Button>
              <Button variant="destructive" onClick={handleDelete} className="bg-red-600 hover:bg-red-700 text-white">
                <Trash2 className="mr-2 h-4 w-4" /> Delete
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

// ------------------------------------ Balances Tab ------------------------------------
const emptyBalanceForm = {
  teacher_id: '',
  academic_year_id: '',
  leave_type_id: '',
  total_days: '',
  used_days: '',
};

const BalancesTab = () => {
  const dispatch = useDispatch();
  const { teachers } = useSelector((s) => s.teacher);
  const { years } = useSelector((s) => s.academicYear);
  const { leaveTypes, balances, loading } = useSelector((s) => s.teacherLeave);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyBalanceForm);

  useEffect(() => {
    dispatch(fetchTeachers());
    dispatch(fetchAcademicYears());
    dispatch(fetchLeaveTypes());
    dispatch(fetchLeaveBalances());
  }, [dispatch]);

  const handleInput = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const teacherLabel = (id) => {
    const t = teachers.find((x) => x.id === id);
    return t ? t.employee_id : id?.slice(0, 8) + '…';
  };
  const yearName = (id) => years.find((y) => y.id === id)?.year_name || id?.slice(0, 8) + '…';
  const typeName = (id) => leaveTypes.find((t) => t.id === id)?.leave_type_name || id?.slice(0, 8) + '…';

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      teacher_id: form.teacher_id,
      academic_year_id: form.academic_year_id,
      leave_type_id: form.leave_type_id,
      total_days: Number(form.total_days),
      used_days: form.used_days === '' ? null : Number(form.used_days),
    };
    const result = await dispatch(createLeaveBalance(payload));
    if (result.meta.requestStatus === 'fulfilled') {
      setForm(emptyBalanceForm);
      setShowForm(false);
      dispatch(fetchLeaveBalances());
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <Button onClick={() => setShowForm((s) => !s)}>
          {showForm ? <XCircle className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
          {showForm ? 'Cancel' : 'Assign Balance'}
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField label="Teacher" name="bal_teacher" required>
              <select name="teacher_id" value={form.teacher_id} onChange={handleInput} className={selectCls} required>
                <option value="">Select teacher</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>{t.employee_id}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Academic Year" name="bal_year" required>
              <select name="academic_year_id" value={form.academic_year_id} onChange={handleInput} className={selectCls} required>
                <option value="">Select year</option>
                {years.map((y) => (
                  <option key={y.id} value={y.id}>{y.year_name}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Leave Type" name="bal_type" required>
              <select name="leave_type_id" value={form.leave_type_id} onChange={handleInput} className={selectCls} required>
                <option value="">Select leave type</option>
                {leaveTypes.map((t) => (
                  <option key={t.id} value={t.id}>{t.leave_type_name}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Total Days" name="bal_total" required helperText="1 to 365">
              <Input name="total_days" type="number" min={1} max={365} value={form.total_days} onChange={handleInput} required />
            </FormField>
            <FormField label="Used Days" name="bal_used" helperText="Optional, min 0">
              <Input name="used_days" type="number" min={0} value={form.used_days} onChange={handleInput} />
            </FormField>
          </div>
          <div className="flex justify-end">
            <Button type="submit" isLoading={loading}>Save Balance</Button>
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Teacher</th>
                <th className="px-4 py-3 font-semibold">Academic Year</th>
                <th className="px-4 py-3 font-semibold">Leave Type</th>
                <th className="px-4 py-3 font-semibold">Total</th>
                <th className="px-4 py-3 font-semibold">Used</th>
                <th className="px-4 py-3 font-semibold">Remaining</th>
                <th className="px-4 py-3 font-semibold">Created</th>
              </tr>
            </thead>
            <tbody>
              {loading && balances.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                  </td>
                </tr>
              ) : balances.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-500">No leave balances found.</td>
                </tr>
              ) : (
                balances.map((b) => (
                  <tr key={b.id} className="border-b border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-200">{teacherLabel(b.teacher_id)}</td>
                    <td className={td}>{yearName(b.academic_year_id)}</td>
                    <td className={td}>{typeName(b.leave_type_id)}</td>
                    <td className={td}>{b.total_days}</td>
                    <td className={td}>{b.used_days}</td>
                    <td className="px-4 py-3">
                      <span className={`font-semibold ${b.remaining_days > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                        {b.remaining_days}
                      </span>
                    </td>
                    <td className={td}>{fmtDate(b.created_at)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// ------------------------------------ Applications Tab ------------------------------------
const emptyAppForm = {
  teacher_id: '',
  leave_type_id: '',
  academic_year_id: '',
  start_date: '',
  start_time: '',
  end_date: '',
  end_time: '',
  reason: '',
};

const ApplicationsTab = () => {
  const dispatch = useDispatch();
  const { teachers } = useSelector((s) => s.teacher);
  const { years } = useSelector((s) => s.academicYear);
  const { leaveTypes, applications, loading } = useSelector((s) => s.teacherLeave);

  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyAppForm);
  const [reviewing, setReviewing] = useState(null);
  const [reviewRemarks, setReviewRemarks] = useState('');
  const [cancelling, setCancelling] = useState(null);

  useEffect(() => {
    dispatch(fetchTeachers());
    dispatch(fetchAcademicYears());
    dispatch(fetchLeaveTypes());
    dispatch(fetchLeaveApplications());
  }, [dispatch]);

  const handleInput = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const teacherLabel = (id) => {
    const t = teachers.find((x) => x.id === id);
    return t ? t.employee_id : id?.slice(0, 8) + '…';
  };
  const yearName = (id) => (id ? years.find((y) => y.id === id)?.year_name || id?.slice(0, 8) + '…' : '—');
  const typeName = (id) => leaveTypes.find((t) => t.id === id)?.leave_type_name || id?.slice(0, 8) + '…';

  const handleApply = async (e) => {
    e.preventDefault();
    const payload = {
      teacher_id: form.teacher_id,
      leave_type_id: form.leave_type_id,
      start_date: toDateTime(form.start_date, form.start_time),
      end_date: toDateTime(form.end_date, form.end_time),
      reason: form.reason,
      academic_year_id: form.academic_year_id || null,
    };
    const result = await dispatch(applyForLeave(payload));
    if (result.meta.requestStatus === 'fulfilled') {
      setForm(emptyAppForm);
      setShowForm(false);
      dispatch(fetchLeaveApplications());
    }
  };

  const handleReview = async (status) => {
    const result = await dispatch(
      reviewLeaveApplication({
        id: reviewing.id,
        data: { status, review_remarks: reviewRemarks || null },
      })
    );
    if (result.meta.requestStatus === 'fulfilled') {
      setReviewing(null);
      setReviewRemarks('');
      dispatch(fetchLeaveApplications());
    }
  };

  const handleCancel = async () => {
    const result = await dispatch(cancelLeaveApplication(cancelling.id));
    if (result.meta.requestStatus === 'fulfilled') {
      setCancelling(null);
      dispatch(fetchLeaveApplications());
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        <Button onClick={() => setShowForm((s) => !s)}>
          {showForm ? <XCircle className="mr-2 h-4 w-4" /> : <Plus className="mr-2 h-4 w-4" />}
          {showForm ? 'Cancel' : 'Apply for Leave'}
        </Button>
      </div>

      {showForm && (
        <form
          onSubmit={handleApply}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField label="Teacher" name="app_teacher" required>
              <select name="teacher_id" value={form.teacher_id} onChange={handleInput} className={selectCls} required>
                <option value="">Select teacher</option>
                {teachers.map((t) => (
                  <option key={t.id} value={t.id}>{t.employee_id}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Leave Type" name="app_type" required>
              <select name="leave_type_id" value={form.leave_type_id} onChange={handleInput} className={selectCls} required>
                <option value="">Select leave type</option>
                {leaveTypes.map((t) => (
                  <option key={t.id} value={t.id}>{t.leave_type_name}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Academic Year" name="app_year">
              <select name="academic_year_id" value={form.academic_year_id} onChange={handleInput} className={selectCls}>
                <option value="">Optional</option>
                {years.map((y) => (
                  <option key={y.id} value={y.id}>{y.year_name}</option>
                ))}
              </select>
            </FormField>
            <FormField label="Start Date" name="app_start_date" required>
              <Input name="start_date" type="date" value={form.start_date} onChange={handleInput} required />
            </FormField>
            <FormField label="Start Time" name="app_start_time">
              <Input name="start_time" type="time" value={form.start_time} onChange={handleInput} />
            </FormField>
            <FormField label="End Date" name="app_end_date" required>
              <Input name="end_date" type="date" value={form.end_date} onChange={handleInput} required />
            </FormField>
            <FormField label="End Time" name="app_end_time">
              <Input name="end_time" type="time" value={form.end_time} onChange={handleInput} />
            </FormField>
          </div>
          <FormField label="Reason" name="app_reason" required>
            <textarea name="reason" value={form.reason} onChange={handleInput} rows={2} maxLength={2000} className={textareaCls} required />
          </FormField>
          <div className="flex justify-end">
            <Button type="submit" isLoading={loading}>Submit Application</Button>
          </div>
        </form>
      )}

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs uppercase bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Teacher</th>
                <th className="px-4 py-3 font-semibold">Leave Type</th>
                <th className="px-4 py-3 font-semibold">Start</th>
                <th className="px-4 py-3 font-semibold">End</th>
                <th className="px-4 py-3 font-semibold">Days</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading && applications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-500">
                    <Loader2 className="mx-auto h-6 w-6 animate-spin" />
                  </td>
                </tr>
              ) : applications.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-slate-500">No leave applications found.</td>
                </tr>
              ) : (
                applications.map((a) => (
                  <tr key={a.id} className="border-b border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors">
                    <td className="px-4 py-3 font-medium text-slate-900 dark:text-slate-200">{teacherLabel(a.teacher_id)}</td>
                    <td className={td}>{typeName(a.leave_type_id)}</td>
                    <td className={td}>{fmtDate(a.start_date)}</td>
                    <td className={td}>{fmtDate(a.end_date)}</td>
                    <td className={td}>{a.total_days}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={statusVariant(a.status)}>{capitalize(a.status)}</StatusBadge>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {a.status === 'pending' && (
                          <Button variant="outline" size="sm" onClick={() => setReviewing(a)} className="text-blue-500 hover:text-blue-600">
                            Review
                          </Button>
                        )}
                        {(a.status === 'pending' || a.status === 'approved') && (
                          <button
                            onClick={() => setCancelling(a)}
                            className="p-1.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                            title="Cancel application"
                          >
                            <Ban size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={!!reviewing} title="Review Leave Application" onClose={() => setReviewing(null)}>
        {reviewing && (
          <div className="space-y-4">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-900/50 p-4 space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Teacher</span><span className="font-medium">{teacherLabel(reviewing.teacher_id)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Leave Type</span><span className="font-medium">{typeName(reviewing.leave_type_id)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Duration</span><span className="font-medium">{fmtDate(reviewing.start_date)} → {fmtDate(reviewing.end_date)} ({reviewing.total_days} days)</span></div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
                <span className="text-slate-500">Reason: </span>
                <span className="text-slate-700 dark:text-slate-300">{reviewing.reason}</span>
              </div>
            </div>
            <FormField label="Review Remarks" name="review_remarks">
              <textarea
                name="review_remarks"
                value={reviewRemarks}
                onChange={(e) => setReviewRemarks(e.target.value)}
                rows={2}
                maxLength={500}
                className={textareaCls}
              />
            </FormField>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setReviewing(null)}>Cancel</Button>
              <Button variant="outline" onClick={() => handleReview('rejected')} className="text-red-500 hover:text-red-600">
                <Ban className="mr-2 h-4 w-4" /> Reject
              </Button>
              <Button onClick={() => handleReview('approved')} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <CheckCircle2 className="mr-2 h-4 w-4" /> Approve
              </Button>
            </div>
          </div>
        )}
      </Modal>

      <Modal open={!!cancelling} title="Cancel Leave Application" onClose={() => setCancelling(null)}>
        {cancelling && (
          <div className="space-y-4">
            <div className="rounded-lg bg-slate-50 dark:bg-slate-900/50 p-4 space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Teacher</span><span className="font-medium">{teacherLabel(cancelling.teacher_id)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Leave Type</span><span className="font-medium">{typeName(cancelling.leave_type_id)}</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Duration</span><span className="font-medium">{fmtDate(cancelling.start_date)} → {fmtDate(cancelling.end_date)} ({cancelling.total_days} days)</span></div>
              <div className="flex justify-between"><span className="text-slate-500">Status</span><span className="font-medium">{capitalize(cancelling.status)}</span></div>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">Are you sure you want to cancel this leave application?</p>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCancelling(null)}>Keep Application</Button>
              <Button onClick={handleCancel} className="bg-red-600 hover:bg-red-700 text-white">
                <Ban className="mr-2 h-4 w-4" /> Cancel Application
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

// ------------------------------------ Main Page ------------------------------------
const LeaveManagement = () => {
  const dispatch = useDispatch();
  const { error, lastMessage } = useSelector((s) => s.teacherLeave);
  const [activeTab, setActiveTab] = useState('types');

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearLeaveError());
    }
  }, [error, dispatch]);

  useEffect(() => {
    if (lastMessage) {
      toast.success(lastMessage);
      dispatch(clearLeaveMessage());
    }
  }, [lastMessage, dispatch]);

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to=".."
          className="p-2 -ml-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors text-slate-500 dark:text-slate-400"
        >
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Leave Management</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manage leave types, teacher leave balances and leave applications.
          </p>
        </div>
      </div>

      <div className="border-b border-slate-200 dark:border-slate-800">
        <div className="flex gap-6">
          {[
            { id: 'types', label: 'Leave Types' },
            { id: 'balances', label: 'Balances' },
            { id: 'applications', label: 'Applications' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`pb-3 pt-1 text-sm font-medium border-b-2 -mb-px transition-colors ${
                activeTab === t.id
                  ? 'border-slate-900 dark:border-white text-slate-900 dark:text-white'
                  : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {activeTab === 'types' && <LeaveTypesTab />}
      {activeTab === 'balances' && <BalancesTab />}
      {activeTab === 'applications' && <ApplicationsTab />}
    </div>
  );
};

export default LeaveManagement;
