import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import userService from '../services/userService';
import useAuth from '../hooks/useAuth';
import Loader from '../components/Loader';

const ProfilePage = () => {
    const { updateUser } = useAuth();
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadProfile = async () => {
            try {
                const response = await userService.getProfile();
                setProfile(response.data);
            } catch (error) {
                toast.error('Unable to load profile');
            } finally {
                setLoading(false);
            }
        };

        loadProfile();
    }, []);

    const handleSave = async (event) => {
        event.preventDefault();
        try {
            const response = await userService.updateProfile(profile);
            const nextUser = {
                ...profile,
                firstName: response.data.firstName || profile.firstName,
                lastName: response.data.lastName || profile.lastName
            };
            setProfile(nextUser);
            updateUser(nextUser);
            toast.success('Profile updated');
        } catch (error) {
            toast.error('Unable to save profile');
        }
    };

    if (loading || !profile) {
        return <Loader label="Loading profile..." />;
    }

    return (
        <form onSubmit={handleSave} className="mx-auto max-w-3xl rounded-[1.75rem] border border-slate-200 bg-white p-8 shadow-sm">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-teal-700">Profile</p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900">Account details</h1>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
                <input className="input" value={profile.firstName || ''} onChange={(e) => setProfile((current) => ({ ...current, firstName: e.target.value }))} />
                <input className="input" value={profile.lastName || ''} onChange={(e) => setProfile((current) => ({ ...current, lastName: e.target.value }))} />
                <input className="input md:col-span-2" value={profile.email || ''} disabled />
                <input className="input md:col-span-2" value={profile.phone || ''} onChange={(e) => setProfile((current) => ({ ...current, phone: e.target.value }))} placeholder="Phone number" />
            </div>
            <button className="mt-6 rounded-2xl bg-slate-950 px-5 py-3 text-sm font-semibold text-white">
                Save changes
            </button>
        </form>
    );
};

export default ProfilePage;
