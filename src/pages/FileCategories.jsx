import { useEffect, useState } from 'react';
import axios from 'axios';
import Navbar from '../components/Navbar';
import {toast} from 'react-toastify';

function FileCategories() {
    const [categories, setCategories] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editModal, setEditModal] = useState({ show: false, category: null });
    const [deleteModal, setDeleteModal] = useState({ show: false, category: null });
    const [form, setForm] = useState({
        fileCategoryName: ''
    });

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [pageSize, setPageSize] = useState(25);
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
        fileCategoryName: ''
    });

    const token = localStorage.getItem('token');
    const company = JSON.parse(localStorage.getItem('selectedCompany'));
    const companyId = company?.companyId;

    useEffect(() => {
        fetchCategories();
    }, [currentPage, pageSize, filters]);

    const authObj = {
        headers: {
            Authorization: `Bearer ${token}`
        },
    };

    const fetchCategories = async () => {
        setLoading(true);
        try {
            let queryString = '';
            const activeFilters = Object.entries(filters)
                .filter(([_, value]) => value.trim() !== '')
                .map(([key, value]) => `${key}=${encodeURIComponent(value)}`);
            
            if (activeFilters.length > 0) {
                queryString = `?${activeFilters.join('&')}`;
            }

            const res = await axios.get(
                `http://localhost:5000/api/v1/fileCategories/get-file-categories-paginated/${currentPage}/${pageSize}/${companyId}${queryString}`, 
                authObj
            );
            setCategories(res.data.fileCategories);
            setTotalPages(res.data.total_pages);
        } catch (error) {
            console.error('Error fetching categories', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom učitavanja kategorija.');
        } finally {
            setLoading(false);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
        setCurrentPage(1);
    };

    const resetFilters = () => {
        setFilters({
            fileCategoryName: ''
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const payload = {
                ...form,
                companyId
            };
            const res = await axios.post('http://localhost:5000/api/v1/fileCategories', payload, authObj);
            await fetchCategories();
            setShowModal(false);
            resetForm();
            toast.success(res.data.message || 'Kategorija uspješno dodana!');
        } catch (error) {
            console.error('Error creating category', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom dodavanja kategorije!');
        }
    };

    const handleEditSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.put(`http://localhost:5000/api/v1/fileCategories`, form, authObj);
            await fetchCategories();
            setEditModal({ show: false, category: null });
            resetForm();
            toast.success(res.data.message || 'Kategorija uspješno ažurirana!');
        } catch (error) {
            console.error('Error updating category', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom ažuriranja kategorije!');
        }
    };

    const handleDelete = async () => {
        try {
            const res = await axios.delete(`http://localhost:5000/api/v1/fileCategories/${deleteModal.category.fileCategoryId}`, authObj);
            await fetchCategories();
            setDeleteModal({ show: false, category: null });
            toast.success(res.data.message || 'Kategorija uspješno obrisana!');
        } catch (error) {
            console.error('Error deleting category', error);
            toast.error(error.response?.data?.message || 'Došlo je do greške prilikom brisanja kategorije!');
        }
    };

    const resetForm = () => {
        setForm({
            fileCategoryName: ''
        });
    };

    const openEditModal = (category) => {
        setForm(category);
        setEditModal({ show: true, category });
    };

    const handleCloseCreateModal = () => {
        setShowModal(false);
        resetForm();
    };

    const handleCloseEditModal = () => {
        setEditModal({ show: false, category: null });
        resetForm();
    };

    return (
        <>
            <Navbar />
            <div className="container mt-4">
                <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap">
                    <h2 className="mb-2 mb-md-0">Kategorije fajlova</h2>
                    <div className="d-flex gap-2">
                        <button 
                            className="btn btn-outline-secondary" 
                            onClick={resetFilters}
                            title="Resetuj filtere"
                        >
                            <i className="bi bi-arrow-counterclockwise"></i>
                            <span className="d-none d-md-inline ms-1">Resetuj filtere</span>
                        </button>
                        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                            <i className="bi bi-plus-lg d-md-none"></i>
                            <span className="d-none d-md-inline">Dodaj novu kategoriju</span>
                        </button>
                    </div>
                </div>

                <div className="table-responsive" style={{ overflowX: 'auto', width: '100%' }}>
                    <table className="table table-striped" style={{ minWidth: '100%' }}>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>
                                    Naziv kategorije
                                    <input
                                        type="text"
                                        name="fileCategoryName"
                                        className="form-control form-control-sm mt-1"
                                        value={filters.fileCategoryName}
                                        onChange={handleFilterChange}
                                        placeholder="Filter..."
                                    />
                                </th>
                                <th>Akcije</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan="3" className="text-center">
                                        <div className="spinner-border text-primary" role="status">
                                            <span className="visually-hidden">Loading...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : categories?.length === 0 ? (
                                <tr>
                                    <td colSpan="3" className="text-center">Nema kategorija</td>
                                </tr>
                            ) : (
                                categories?.map((category, index) => (
                                    <tr key={category.fileCategoryId}>
                                        <td>{index + 1}</td>
                                        <td>{category.fileCategoryName}</td>
                                        <td>
                                            <div className="d-flex gap-1">
                                                <button 
                                                    className="btn btn-outline-warning btn-sm" 
                                                    onClick={() => openEditModal(category)}
                                                    title="Uredi"
                                                >
                                                    <i className="bi bi-pencil"></i>
                                                </button>
                                                <button 
                                                    className="btn btn-outline-danger btn-sm" 
                                                    onClick={() => setDeleteModal({ show: true, category })}
                                                    title="Obriši"
                                                >
                                                    <i className="bi bi-trash"></i>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <nav>
                    <ul className="pagination justify-content-center flex-wrap">
                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => setCurrentPage(1)}>Prva</button>
                        </li>
                        <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => setCurrentPage(currentPage - 1)}>Prethodna</button>
                        </li>
                        <li className="page-item active">
                            <span className="page-link">{currentPage} / {totalPages}</span>
                        </li>
                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => setCurrentPage(currentPage + 1)}>Sljedeća</button>
                        </li>
                        <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                            <button className="page-link" onClick={() => setCurrentPage(totalPages)}>Posljednja</button>
                        </li>
                        <li className="page-item">
                            <select 
                                className="form-select ms-2" 
                                value={pageSize} 
                                onChange={(e) => setPageSize(Number(e.target.value))}
                                style={{ width: 'auto' }}
                            >
                                <option value="10">10</option>
                                <option value="25">25</option>
                                <option value="50">50</option>
                                <option value="100">100</option>
                            </select>
                        </li>
                    </ul>
                </nav>
            </div>

            {showModal && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', position: 'fixed', inset: 0, zIndex: 1040 }}
                        onClick={handleCloseCreateModal}
                    />
                    <div
                        className="modal show d-block"
                        tabIndex="-1"
                        style={{ zIndex: 1050 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-dialog">
                            <div className="modal-content">
                                <form onSubmit={handleSubmit}>
                                    <div className="modal-header">
                                        <h5 className="modal-title">Dodaj novu kategoriju</h5>
                                        <button type="button" className="btn-close" onClick={handleCloseCreateModal}></button>
                                    </div>
                                    <div className="modal-body">
                                        <div className="mb-3">
                                            <label className="form-label">Naziv kategorije</label>
                                            <input 
                                                type="text" 
                                                name="fileCategoryName" 
                                                className="form-control" 
                                                value={form.fileCategoryName} 
                                                onChange={handleChange} 
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="modal-footer">
                                        <button type="button" className="btn btn-secondary" onClick={handleCloseCreateModal}>Otkaži</button>
                                        <button type="submit" className="btn btn-primary">Spasi</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {editModal.show && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', position: 'fixed', inset: 0, zIndex: 1040 }}
                        onClick={handleCloseEditModal}
                    />
                    <div
                        className="modal show d-block"
                        tabIndex="-1"
                        style={{ zIndex: 1050 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-dialog">
                            <div className="modal-content">
                                <form onSubmit={handleEditSubmit}>
                                    <div className="modal-header">
                                        <h5 className="modal-title">Uredi kategoriju</h5>
                                        <button type="button" className="btn-close" onClick={handleCloseEditModal}></button>
                                    </div>
                                    <div className="modal-body">
                                        <div className="mb-3">
                                            <label className="form-label">Naziv kategorije</label>
                                            <input 
                                                type="text" 
                                                name="fileCategoryName" 
                                                className="form-control" 
                                                value={form.fileCategoryName} 
                                                onChange={handleChange} 
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="modal-footer">
                                        <button type="button" className="btn btn-secondary" onClick={handleCloseEditModal}>Otkaži</button>
                                        <button type="submit" className="btn btn-primary">Spasi izmjene</button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </>
            )}

            {deleteModal.show && (
                <>
                    <div
                        className="modal-backdrop fade show"
                        style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)', position: 'fixed', inset: 0, zIndex: 1040 }}
                        onClick={() => setDeleteModal({ show: false, category: null })}
                    />
                    <div
                        className="modal show d-block"
                        tabIndex="-1"
                        style={{ zIndex: 1050 }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="modal-dialog">
                            <div className="modal-content">
                                <div className="modal-header">
                                    <h5 className="modal-title">Potvrda brisanja</h5>
                                    <button type="button" className="btn-close" onClick={() => setDeleteModal({ show: false, category: null })}></button>
                                </div>
                                <div className="modal-body">
                                    <p>Jeste li sigurni da želite obrisati kategoriju <strong>{deleteModal.category.fileCategoryName}</strong>?</p>
                                </div>
                                <div className="modal-footer">
                                    <button type="button" className="btn btn-secondary" onClick={() => setDeleteModal({ show: false, category: null })}>Otkaži</button>
                                    <button type="button" className="btn btn-danger" onClick={handleDelete}>Obriši</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </>
    );
}

export default FileCategories;