import { useParams, useNavigate } from 'react-router-dom';
import ServiceDetailScreen from '../components/ServiceDetailScreen';

const ServiceDetailPage = () => {
  const { service } = useParams<{ service: string }>();
  const navigate = useNavigate();

  if (!service) {
    navigate('/');
    return null;
  }

  return (
    <ServiceDetailScreen
      service={service}
      onBack={() => navigate('/')}
      onCall={() => navigate('/call')}
    />
  );
};

export default ServiceDetailPage;

