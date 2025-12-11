import SeniorMode from '../components/SeniorMode';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  const navigate = useNavigate();

  return (
    <SeniorMode
      setUserMode={() => navigate('/volunteer/login')}
      setIsAuthenticated={() => {}}
    />
  );
};

export default HomePage;
