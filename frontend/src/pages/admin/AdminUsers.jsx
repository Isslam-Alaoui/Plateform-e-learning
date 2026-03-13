// GESTION DES UTILISATEURS : Console d'administration pour gérer les comptes (Étudiants, Profs, Admins)
// Permet de créer, modifier les rôles, réinitialiser les mots de passe et supprimer des comptes.

import React, { useState, useEffect } from 'react';
import { userService } from '../../services/api';

const AdminUsers = () => {
    // États pour la liste et la gestion des données
    const [users, setUsers] = useState([]); // Liste des utilisateurs
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false); // Contrôle l'affichage de la fenêtre surgissante
    const [editingUser, setEditingUser] = useState(null); // Utilisateur en cours de modification (null si création)

    // Données du formulaire (initialisées par défaut)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'student'
    });

    // Notifications pour l'interface
    const [message, setMessage] = useState({ type: '', text: '' });

    // Charger les utilisateurs au démarrage
    useEffect(() => {
        loadUsers();
    }, []);

    /**
     * RÉCUPÉRATION DES UTILISATEURS
     */
    const loadUsers = async () => {
        try {
            const response = await userService.getAll();
            setUsers(response.data);
        } catch (error) {
            console.error('Erreur lors de la récupération des utilisateurs:', error);
        } finally {
            setLoading(false);
        }
    };

    /**
     * Action : Ouvrir la fenêtre de création/modification
     * @param {object|null} user - L'objet utilisateur si modif, null si création
     */
    const handleOpenModal = (user = null) => {
        if (user) {
            setEditingUser(user);
            setFormData({
                name: user.name,
                email: user.email,
                password: '', // On laisse vide par sécurité
                role: user.role
            });
        } else {
            setEditingUser(null);
            setFormData({
                name: '',
                email: '',
                password: '',
                role: 'student'
            });
        }
        setShowModal(true);
    };

    /**
     * Action : Valider le formulaire (Création ou Mise à jour)
     */
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingUser) {
                // Mise à jour d'un compte existant
                await userService.update(editingUser.id, formData);
                setMessage({ type: 'success', text: 'Profil mis à jour avec succès' });
            } else {
                // Création d'un nouveau compte
                await userService.create(formData);
                setMessage({ type: 'success', text: 'Nouvel utilisateur enregistré' });
            }
            loadUsers(); // Recharger la liste
            setShowModal(false); // Fermer la fenêtre
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.message || 'Erreur lors de l\'enregistrement' });
        }
    };

    /**
     * Action : Supprimer définitivement un utilisateur
     */
    const handleDelete = async (id) => {
        if (window.confirm('Êtes-vous sûr de vouloir supprimer ce compte ? Cette action est irréversible.')) {
            try {
                await userService.delete(id);
                loadUsers();
                setMessage({ type: 'success', text: 'Compte supprimé' });
            } catch (error) {
                setMessage({ type: 'error', text: error.response?.data?.message || 'Erreur lors de la suppression' });
            }
        }
    };

    // Écran de chargement
    if (loading) return (
        <div className="p-20 text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

            {/* En-tête */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 uppercase tracking-tighter">Utilisateurs</h1>
                    <p className="text-gray-400 font-bold text-[10px] uppercase tracking-widest mt-1">Contrôle total des accès et des permissions</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="bg-primary-600 text-white px-6 py-3 rounded-xl font-black uppercase text-xs tracking-widest hover:bg-primary-700 transition shadow-lg shadow-primary-200"
                >
                    ➕ Nouvel Utilisateur
                </button>
            </div>

            {/* Alertes de confirmation */}
            {message.text && (
                <div className={`mb-6 px-6 py-4 rounded-xl font-bold text-sm shadow-sm flex items-center ${message.type === 'success' ? 'bg-green-50 text-green-700 border border-green-100' : 'bg-red-50 text-red-700 border border-red-100'
                    }`}>
                    <span className="mr-3">{message.type === 'success' ? '✅' : '⚠️'}</span>
                    {message.text}
                </div>
            )}

            {/* Liste des utilisateurs sous forme de tableau */}
            <div className="bg-white shadow-2xl rounded-2xl overflow-hidden border border-gray-100 ring-4 ring-gray-50/50">
                <table className="min-w-full divide-y divide-gray-100">
                    <thead className="bg-gray-50/50">
                        <tr>
                            <th className="px-6 py-5 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">Identité</th>
                            <th className="px-6 py-5 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">Contact</th>
                            <th className="px-6 py-5 text-left text-[10px] font-black uppercase text-gray-400 tracking-widest">Fonction</th>
                            <th className="px-6 py-5 text-right text-[10px] font-black uppercase text-gray-400 tracking-widest">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-50">
                        {users.map((u) => (
                            <tr key={u.id} className="hover:bg-primary-50/20 transition-colors">
                                <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-900 font-black">{u.name}</td>
                                <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-500 font-medium">{u.email}</td>
                                <td className="px-6 py-5 whitespace-nowrap">
                                    <span className={`px-4 py-1.5 text-[9px] font-black uppercase tracking-widest rounded-full shadow-sm ${u.role === 'admin' ? 'bg-red-500 text-white' :
                                        u.role === 'professor' ? 'bg-primary-600 text-white' :
                                            'bg-green-500 text-white'
                                        }`}>
                                        {u.role}
                                    </span>
                                </td>
                                <td className="px-6 py-5 whitespace-nowrap text-right text-sm font-medium">
                                    <button onClick={() => handleOpenModal(u)} className="text-primary-600 hover:text-primary-900 mr-6 font-black uppercase text-[10px] tracking-widest">Modifier</button>
                                    <button onClick={() => handleDelete(u.id)} className="text-red-500 hover:text-red-700 font-black uppercase text-[10px] tracking-widest">Supprimer</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* FENÊTRE SURGISSANTE (MODAL) : Formulaire */}
            {showModal && (
                <div className="fixed inset-0 bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl border border-gray-100">
                        <h2 className="text-2xl font-black text-gray-900 mb-6 uppercase tracking-tight">
                            {editingUser ? 'Éditer le Profil' : 'Nouveau Compte'}
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            <div>
                                <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-2">Nom Complet</label>
                                <input
                                    type="text"
                                    required
                                    placeholder="Ex: Jean Dupont"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full bg-gray-50 border-gray-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary-500 transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-2">Adresse Email</label>
                                <input
                                    type="email"
                                    required
                                    placeholder="jean@exemple.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full bg-gray-50 border-gray-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary-500 transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-2">
                                    Mot de passe {editingUser && <span className="text-primary-400 italic">(Vider pour conserver)</span>}
                                </label>
                                <input
                                    type="password"
                                    required={!editingUser}
                                    placeholder="••••••••"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                    className="w-full bg-gray-50 border-gray-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary-500 transition-all"
                                />
                            </div>
                            <div>
                                <label className="block text-[10px] font-black uppercase text-gray-400 tracking-widest mb-2">Attribution du Rôle</label>
                                <select
                                    value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                                    className="w-full bg-gray-50 border-gray-100 rounded-xl px-4 py-3 text-sm font-bold focus:ring-2 focus:ring-primary-500 transition-all"
                                >
                                    <option value="student">Étudiant (Apprenant)</option>
                                    <option value="professor">Professeur (Formateur)</option>
                                    <option value="admin">Administrateur (Gestion)</option>
                                </select>
                            </div>

                            <div className="flex justify-end gap-3 mt-10">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-6 py-3 text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-gray-600 transition-colors"
                                >
                                    Annuler
                                </button>
                                <button
                                    type="submit"
                                    className="px-8 py-3 bg-primary-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-primary-700 transition shadow-lg shadow-primary-100"
                                >
                                    Confirmer
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminUsers;
