import React, { useState, useEffect, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import apiClient from '../apiClient'; 


interface ReviewFormData {
    nombreRest: string;
    calificacion: number;
    fechaVisita: string;
    observaciones: string;
}

const ReviewFormPage: React.FC = () => {
    const { reviewId } = useParams<{ reviewId: string }>(); 
    const navigate = useNavigate();
    
    const isEditing = !!reviewId;
    
    const [formData, setFormData] = useState<ReviewFormData>({
        nombreRest: '',
        calificacion: 1, 
        fechaVisita: new Date().toISOString().substring(0, 10), 
        observaciones: '',
    });

    const [loading, setLoading] = useState<boolean>(false);
    const [pageError, setPageError] = useState<string | null>(null);
    const [submitMessage, setSubmitMessage] = useState<string | null>(null);
    const [initialLoading, setInitialLoading] = useState<boolean>(isEditing); 

   
    useEffect(() => {
        if (!isEditing) return;

        const fetchReview = async () => {
            try {
                const response = await apiClient.get(`/review/${reviewId}`);
                const data = response.data.review;

                setFormData({
                    nombreRest: data.nombreRest,
                    calificacion: data.calificacion,
                    fechaVisita: new Date(data.fechaVisita).toISOString().substring(0, 10), 
                    observaciones: data.observaciones || '',
                });
            } catch (err: any) {
                setPageError('Error al cargar la reseña. Puede que no exista o no tengas permisos.');
            } finally {
                setInitialLoading(false);
            }
        };

        fetchReview();
    }, [isEditing, reviewId]);


    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };


    const handleRatingChange = (newRating: number) => {
        setFormData(prev => ({ ...prev, calificacion: newRating }));
    };


    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setPageError(null);
        setSubmitMessage(null);
        setLoading(true);

       
        const reviewData = {
            ...formData,
            calificacion: Number(formData.calificacion), 
        };

        try {
            if (isEditing) {
                
                await apiClient.put(`/review/update/${reviewId}`, reviewData);
                setSubmitMessage('Reseña actualizada correctamente.');
            } else {
                
                await apiClient.post('/review', reviewData);
                setFormData({ 
                    nombreRest: '',
                    calificacion: 1,
                    fechaVisita: new Date().toISOString().substring(0, 10),
                    observaciones: '',
                });
                setSubmitMessage('Reseña creada correctamente.');
            }
            
            
            setTimeout(() => navigate('/reseñas'), 2000);

        } catch (err: any) {
            const errorMessage = err.response?.data?.message || `Error al ${isEditing ? 'actualizar' : 'crear'} la reseña.`;
            setPageError(errorMessage);
            setLoading(false);
        }
    };

    
    const StarRating = ({ rating, onChange, disabled }: { rating: number, onChange: (r: number) => void, disabled: boolean }) => {
        return (
            <div className="d-flex align-items-center">
                {[1, 2, 3, 4, 5].map((starValue) => (
                    <span
                        key={starValue}
                        onClick={() => !disabled && onChange(starValue)}
                        style={{
                            cursor: disabled ? 'default' : 'pointer',
                            fontSize: '2rem',
                            color: starValue <= rating ? '#ffc107' : '#adb5bd', 
                            transition: 'color 0.2s',
                            opacity: starValue <= rating ? 1 : 0.4, 
                            textShadow: starValue <= rating ? '0 0 8px rgba(255, 193, 7, 0.7)' : 'none', 
                        }}
                        className="me-2"
                    >
                        ★
                    </span>
                ))}
            </div>
        );
    };


    if (initialLoading) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-primary" role="status"></div>
                <p className="mt-2">Cargando datos de la reseña...</p>
            </div>
        );
    }

    return (
        <div className="container py-5">
            <header className="d-flex justify-content-between align-items-center mb-5">
                <h1 className="display-6" style={{ fontWeight: 800 }}>
                    <span style={{ color: 'var(--color-primary)' }}>//</span> {isEditing ? 'EDITAR RESEÑA' : 'NUEVA RESEÑA'}
                </h1>
                <button onClick={() => navigate('/reseñas')} className="btn btn-outline-secondary shadow-sm">
                    Volver al Dashboard
                </button>
            </header>

            <div className="row justify-content-center">
                <div className="col-md-8 col-lg-6 col-xl-5"> 
                    <div className="card shadow-lg p-5">
                        
                        <form onSubmit={handleSubmit}>

                            <div className="mb-4">
                                <label htmlFor="nombreRest" className="form-label">Nombre del Restaurante <span className="text-danger">*</span></label>
                                <input 
                                    type="text" 
                                    id="nombreRest" 
                                    name="nombreRest" 
                                    className="form-control" 
                                    value={formData.nombreRest} 
                                    onChange={handleChange} 
                                    required 
                                    disabled={loading} 
                                />
                            </div>


                            <div className="mb-4">
                                <label htmlFor="calificacion" className="form-label">Calificación (1-5) <span className="text-danger">*</span></label>
                                <StarRating 
                                    rating={formData.calificacion} 
                                    onChange={handleRatingChange} 
                                    disabled={loading}
                                />
                                <div className="text-muted mt-1" style={{ fontSize: '0.85rem' }}>
                                    Puntuación actual: {formData.calificacion}/5
                                </div>
                            </div>
                            
                           
                            <div className="mb-4">
                                <label htmlFor="fechaVisita" className="form-label">Fecha de Visita <span className="text-danger">*</span></label>
                                
                                <input 
                                    type="date" 
                                    id="fechaVisita" 
                                    name="fechaVisita" 
                                    className="form-control" 
                                    value={formData.fechaVisita} 
                                    onChange={handleChange} 
                                    required 
                                    disabled={loading} 
                                />
                            </div>

                            
                            <div className="mb-4">
                                <label htmlFor="observaciones" className="form-label">Observaciones</label>
                                <textarea 
                                    id="observaciones" 
                                    name="observaciones" 
                                    className="form-control" 
                                    rows={4} 
                                    value={formData.observaciones} 
                                    onChange={handleChange} 
                                    disabled={loading} 
                                />
                            </div>

                            
                            {pageError && (
                                <div className="alert alert-danger text-center" role="alert">
                                    {pageError}
                                </div>
                            )}
                            {submitMessage && (
                                <div className="alert alert-success text-center" role="alert">
                                    {submitMessage}
                                </div>
                            )}

                            
                            <button 
                                type="submit" 
                                className="btn btn-primary w-100 mt-3"
                                disabled={loading || !!submitMessage}
                            >
                                {loading ? (
                                    <>
                                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                        {isEditing ? 'Guardando cambios...' : 'Creando reseña...'}
                                    </>
                                ) : (
                                    isEditing ? 'Actualizar Reseña' : 'Crear Reseña'
                                )}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ReviewFormPage;