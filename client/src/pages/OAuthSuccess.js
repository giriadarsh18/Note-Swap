import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setToken, fetchMe } from '../redux/slices/authSlice';

export default function OAuthSuccess() {
  const [params] = useSearchParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  useEffect(() => {
    const token = params.get('token');
    if (token) {
      dispatch(setToken(token));
      dispatch(fetchMe()).then(() => navigate('/dashboard'));
    } else {
      navigate('/login');
    }
  }, [params, dispatch, navigate]);

  return <div className="flex justify-center items-center min-h-screen"><p>Signing you in...</p></div>;
}
