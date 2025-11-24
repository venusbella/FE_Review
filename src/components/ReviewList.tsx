import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../apiClient';
import { useAuth } from '../context/AuthContext'; 


interface Review {
    _id: string;
    nombreRest: string;
    calificacion: number;
    fechaVisita: string;
    observaciones?: string;
}

const ReviewList: React.FC = () => {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [notification, setNotification] = useState<{ message: string, type: 'success' | 'danger' } | null>(null);
    const [showConfirm, setShowConfirm] = useState<string | null>(null); 

    const { userName, logout } = useAuth(); 
    const navigate = useNavigate();

    
    const renderStars = (rating: number) => {
        const fullStars = Math.floor(rating);
        const emptyStars = 5 - fullStars;
        return (
            <>
                {[...Array(fullStars)].map((_, i) => (
                    <span key={`full-${i}`} className="text-warning me-1">★</span>
                ))}
                {[...Array(emptyStars)].map((_, i) => (
                    <span key={`empty-${i}`} className="text-muted me-1" style={{opacity: 0.3}}>★</span>
                ))}
            </>
        );
    };

    const fetchReviews = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            
            const response = await apiClient.get<{ reviews: Review[] }>('/reviews'); 
            
          
            const sortedReviews = (response.data.reviews || []).sort((a, b) => 
                new Date(b.fechaVisita).getTime() - new Date(a.fechaVisita).getTime()
            );
            
            setReviews(sortedReviews);
        } catch (err: any) {
            setError('Error al cargar tus reseñas. Es posible que el token haya expirado.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchReviews();
    }, [fetchReviews]);
    
    const handleView = (reviewId: string) => {
        navigate(`/reseñas/editar/${reviewId}`);
    };


    const handleStartDelete = (reviewId: string) => {
        setShowConfirm(reviewId);
    };
    

    const handleCancelDelete = () => {
        setShowConfirm(null);
    };

    const handleDelete = async () => {
        if (!showConfirm) return;

        const reviewIdToDelete = showConfirm;
        setShowConfirm(null); 

        try {
            await apiClient.delete(`/review/delete/${reviewIdToDelete}`);
            setNotification({ message: 'Reseña eliminada correctamente.', type: 'success' });
            fetchReviews(); 
        } catch (err: any) {
            const errorMessage = err.response?.data?.message || 'Error al eliminar. La reseña no te pertenece o no existe.';
            setNotification({ message: errorMessage, type: 'danger' });
        }
        
        setTimeout(() => setNotification(null), 3000);
    };

    return (
        <div className="container py-5">
            
            {showConfirm && (
                <div className="modal d-block" tabIndex={-1} style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1060 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="card shadow-lg" style={{ borderRadius: '12px' }}>
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title" style={{ color: 'var(--color-primary)' }}>Confirmar Eliminación</h5>
                            </div>
                            <div className="card-body">
                                <p>¿Estás seguro de que quieres eliminar esta reseña permanentemente?</p>
                            </div>
                            <div className="card-footer d-flex justify-content-end bg-transparent border-0 pt-0">
                                <button type="button" className="btn btn-outline-secondary me-2" onClick={handleCancelDelete}>
                                    Cancelar
                                </button>
                                <button type="button" className="btn btn-danger" onClick={handleDelete} style={{ background: '#ff4757', border: 'none' }}>
                                    Eliminar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            
            {notification && (
                <div className={`alert alert-${notification.type} position-fixed top-0 start-50 translate-middle-x mt-4 shadow-lg`} 
                     role="alert" 
                     style={{ zIndex: 1050, minWidth: '300px' }}
                >
                    {notification.message}
                </div>
            )}

            
            <header className="d-flex justify-content-between align-items-center py-4 mb-5 border-bottom border-secondary-subtle">
                <h1 className="display-6" style={{ fontWeight: 800 }}>
                    <span style={{ color: 'var(--color-primary)' }}>Bienvenido,</span> {userName || 'Usuario'}
                </h1>
                <nav className="d-flex align-items-center">
                    <button onClick={() => navigate('/reseñas/nueva')} className="btn btn-primary me-3 shadow-lg">
                        <i className="bi bi-plus-lg me-2"></i> Agregar Nueva
                    </button>
                    <button onClick={logout} className="btn btn-outline-danger shadow-sm">
                        Cerrar Sesión
                    </button>
                </nav>
            </header>
            
            <h2 className="mb-4" style={{ fontWeight: 700, fontSize: '1.75rem' }}>
                Tus Reseñas Recientes
            </h2>
            
            
            {loading && <div className="text-center py-5"><div className="spinner-border text-primary" role="status"></div><p className="mt-2">Cargando reseñas...</p></div>}
            {error && <div className="alert alert-danger">{error}</div>}

            {(!loading && !error && reviews.length === 0) && (
                <div className="alert alert-info text-center py-4 card">
                    <p className="mb-0">Aún no tienes reseñas registradas. ¡Empieza por añadir la primera!</p>
                </div>
            )}

            
            <div className="row g-4">
                {reviews.map((review) => (
                    <div className="col-lg-4 col-md-6" key={review._id}>
                        <div 
                            className="card h-100 p-4 border-0" 
                            style={{ cursor: 'pointer', transition: 'all 0.3s', borderLeft: `5px solid var(--color-primary)` }}
                            onClick={() => handleView(review._id)}
                        >
                            <div className="d-flex justify-content-between align-items-start mb-3">
                                <h5 className="card-title text-primary mb-0" style={{ fontWeight: 700 }}>
                                    {review.nombreRest}
                                </h5>
                                <div className="text-end">
                                    {renderStars(review.calificacion)}
                                </div>
                            </div>

                            <p className="card-text mb-2 flex-grow-1" style={{ fontSize: '0.95rem' }}>
                                {review.observaciones ? `${review.observaciones.substring(0, 70)}...` : "*Sin observaciones.*"}
                            </p>

                            <div className="d-flex justify-content-between align-items-center mt-auto pt-3 border-top border-secondary-subtle">
                                <p className="card-text mb-0" style={{ color: 'var(--color-muted)', fontSize: '0.9rem' }}>
                                    Visitado: {new Date(review.fechaVisita).toLocaleDateString()}
                                </p>
                                
                                <button 
                                    className="btn btn-sm btn-outline-danger ms-3" 
                                    onClick={(e) => {
                                        e.stopPropagation(); 
                                        handleStartDelete(review._id);
                                    }}
                                >
                                    Eliminar
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default ReviewList;