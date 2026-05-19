import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import userService from '../services/userService';
import Loader from '../components/Loader';
import UserPresenceBadge from '../components/UserPresenceBadge';
import { connectSocket, getSocket } from '../services/socket';




const initialForm = {
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    role: 'agent',
    phone: ''
};

const initialEditForm = {
    firstName: '',
    lastName: '',
    role: 'agent',
    agentType: '',
    departmentId: '',
    phone: '',
    status: 'active'
};

const UsersPage = () => {
    const [users, setUsers] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [loading, setLoading] = useState(true);

    const [editingUserId, setEditingUserId] = useState(null);
    const [editForm, setEditForm] = useState(initialEditForm);
    const [savingEdit, setSavingEdit] = useState(false);

    const departments = useMemo(() => [{ id: '6', name: 'IT Support' }], []);

    const loadUsers = async () => {
        setLoading(true);
        try {
            const response = await userService.getUsersPresence({ limit: 20 });
            // backend returns { success, data: [...] }
            setUsers(response?.data || []);
        } catch (error) {
            toast.error('Unable to load users');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();

        // Realtime presence updates (online/offline)
        const socket = connectSocket();
        const instance = socket || getSocket();
        if (!instance) return;

        const onPresenceUpdate = ({ userId, status }) => {
            setUsers((prev) =>
                prev.map((u) =>
                    String(u.id) === String(userId)
                        ? { ...u, presence: status }
                        : u
                )
            );
        };

        instance.on('presence:update', onPresenceUpdate);

        return () => {
            instance.off('presence:update', onPresenceUpdate);
        };
    }, []);


    const handleCreateUser = async (event) => {
        event.preventDefault();
        try {
            await userService.createUser(form);
            toast.success('User created');
            setForm(initialForm);
            await loadUsers();
        } catch (error) {
            toast.error(error.response?.data?.error?.message || 'Unable to create user');
        }
    };

    const startEdit = (account) => {
        setEditingUserId(account.id);
        setEditForm({
            firstName: account.first_name || '',
            lastName: account.last_name || '',
            role: account.role || 'agent',
            agentType: account.agent_type || '',
            departmentId: account.department_id ? String(account.department_id) : '',
            phone: account.phone || '',
            status: account.status || 'active'
        });
    };

    const cancelEdit = () => {
        setEditingUserId(null);
        setEditForm(initialEditForm);
    };

    const handleUpdateUser = async (event) => {

        event.preventDefault();
        if (!editingUserId) return;

        setSavingEdit(true);
        try {
            const payload = {
                firstName: editForm.firstName,
                lastName: editForm.lastName,
                role: editForm.role,
                phone: editForm.phone,
                status: editForm.status
            };

            if (editForm.role === 'agent') {
                payload.agentType = editForm.agentType;
                payload.departmentId = editForm.departmentId || null;
            } else {
                payload.agentType = null;
                payload.departmentId = editForm.departmentId || null;
            }

            await userService.updateUser(editingUserId, payload);
            toast.success('User updated');
            cancelEdit();
            await loadUsers();
        } catch (error) {
            toast.error(error.response?.data?.error?.message || 'Unable to update user');
        } finally {
            setSavingEdit(false);
        }
    };

    const handleDeleteUser = async (userId) => {
        const confirmed = window.confirm('Are you sure you want to delete this user?');
        if (!confirmed) return;

        try {
            await userService.deleteUser(userId);
            toast.success('User deleted');
            await loadUsers();
        } catch (error) {
            toast.error(error.response?.data?.error?.message || 'Unable to delete user');
        }
    };

    if (loading) {
        return <Loader label="Loading users..." />;
    }

    return (
        <div className="grid gap-6 xl:grid-cols-[0.95fr_1.05fr]">
            <form onSubmit={handleCreateUser} className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                <h1 className="text-2xl font-semibold text-slate-900">Invite support staff</h1>
                <p className="mt-2 text-sm text-slate-500">Create customer, agent, or admin accounts from a single control panel.</p>

                <div className="mt-6 space-y-4">
                    <input
                        className="input"
                        placeholder="First name"
                        value={form.firstName}
                        onChange={(e) => setForm((current) => ({ ...current, firstName: e.target.value }))}
                        required
                    />
                    <input
                        className="input"
                        placeholder="Last name"
                        value={form.lastName}
                        onChange={(e) => setForm((current) => ({ ...current, lastName: e.target.value }))}
                        required
                    />
                    <input
                        className="input"
                        type="email"
                        placeholder="Email"
                        value={form.email}
                        onChange={(e) => setForm((current) => ({ ...current, email: e.target.value }))}
                        required
                    />
                    <input
                        className="input"
                        type="password"
                        placeholder="Temporary password"
                        value={form.password}
                        onChange={(e) => setForm((current) => ({ ...current, password: e.target.value }))}
                        required
                    />
                    <input
                        className="input"
                        placeholder="Phone"
                        value={form.phone}
                        onChange={(e) => setForm((current) => ({ ...current, phone: e.target.value }))}
                    />
                    <select
                        className="input"
                        value={form.role}
                        onChange={(e) => setForm((current) => ({ ...current, role: e.target.value }))}
                    >
                        <option value="customer">Customer</option>
                        <option value="agent">Support Agent</option>
                        <option value="admin">Admin</option>
                    </select>

                    {form.role === 'agent' && (
                        <>
                            <select
                                className="input"
                                value={form.agentType || ''}
                                onChange={(e) => setForm((current) => ({ ...current, agentType: e.target.value }))}
                            >
                                <option value="">Choose support category</option>
                                <option value="Hardware/Networking">Hardware/Networking</option>
                                <option value="Software/System">Software/System</option>
                            </select>
                            <select
                                className="input"
                                value={form.departmentId || ''}
                                onChange={(e) => setForm((current) => ({ ...current, departmentId: e.target.value }))}
                            >
                                <option value="">Choose department (optional)</option>
                                {departments.map((d) => (
                                    <option key={d.id} value={d.id}>
                                        {d.name}
                                    </option>
                                ))}
                            </select>
                        </>
                    )}

                    {form.role === 'admin' && (
                        <p className="text-sm text-slate-500">For admins, agent type is not required.</p>
                    )}

                    <button className="w-full rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white">
                        Create user
                    </button>
                </div>
            </form>

            <div className="rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm">
                <h2 className="text-2xl font-semibold text-slate-900">Platform users</h2>

                <div className="mt-6 space-y-3">
                    {users.map((account) => (
                        <div key={account.id} className="rounded-3xl border border-slate-200 p-4">
                            {editingUserId === account.id ? (
                                <form onSubmit={handleUpdateUser} className="space-y-3">
                                    <div className="flex gap-3">
                                        <input
                                            className="input"
                                            placeholder="First name"
                                            value={editForm.firstName}
                                            onChange={(e) => setEditForm((c) => ({ ...c, firstName: e.target.value }))}
                                            required
                                        />
                                        <input
                                            className="input"
                                            placeholder="Last name"
                                            value={editForm.lastName}
                                            onChange={(e) => setEditForm((c) => ({ ...c, lastName: e.target.value }))}
                                            required
                                        />
                                    </div>

                                    <div className="flex gap-3">
                                        <input
                                            className="input"
                                            placeholder="Phone"
                                            value={editForm.phone}
                                            onChange={(e) => setEditForm((c) => ({ ...c, phone: e.target.value }))}
                                        />
                                        <select
                                            className="input"
                                            value={editForm.status}
                                            onChange={(e) => setEditForm((c) => ({ ...c, status: e.target.value }))}
                                        >
                                            <option value="active">active</option>
                                            <option value="inactive">inactive</option>
                                        </select>
                                    </div>

                                    <select
                                        className="input"
                                        value={editForm.role}
                                        onChange={(e) => setEditForm((c) => ({ ...c, role: e.target.value }))}
                                    >
                                        <option value="customer">Customer</option>
                                        <option value="agent">Support Agent</option>
                                        <option value="admin">Admin</option>
                                    </select>

                                    {editForm.role === 'agent' && (
                                        <>
                                            <select
                                                className="input"
                                                value={editForm.agentType || ''}
                                                onChange={(e) => setEditForm((c) => ({ ...c, agentType: e.target.value }))}
                                            >
                                                <option value="">Choose support category</option>
                                                <option value="Hardware/Networking">Hardware/Networking</option>
                                                <option value="Software/System">Software/System</option>
                                            </select>
                                            <select
                                                className="input"
                                                value={editForm.departmentId || ''}
                                                onChange={(e) => setEditForm((c) => ({ ...c, departmentId: e.target.value }))}
                                            >
                                                <option value="">Choose department (optional)</option>
                                                {departments.map((d) => (
                                                    <option key={d.id} value={d.id}>
                                                        {d.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </>
                                    )}

                                    <div className="flex gap-3">
                                        <button
                                            type="submit"
                                            disabled={savingEdit}
                                            className="flex-1 rounded-2xl bg-slate-950 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60"
                                        >
                                            {savingEdit ? 'Saving...' : 'Save'}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={cancelEdit}
                                            className="rounded-2xl border border-slate-200 bg-white px-5 py-2 text-sm font-semibold text-slate-800"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <>
                                    <p className="text-base font-semibold text-slate-900">
                                        {account.first_name} {account.last_name}
                                    </p>
                                    <p className="mt-1 text-sm text-slate-500">{account.email}</p>
                                    <p className="mt-2 text-xs uppercase tracking-[0.2em] text-slate-400">
                                        {account.role} • {account.status}
                                    </p>
                                    <div className="mt-2">
                                        <UserPresenceBadge presence={account.presence} />
                                    </div>


                                    <div className="mt-4 flex gap-3">
                                        <button
                                            type="button"
                                            onClick={() => startEdit(account)}
                                            className="flex-1 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-800"
                                        >
                                            Edit
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleDeleteUser(account.id)}
                                            className="flex-1 rounded-2xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default UsersPage;

