import { useNavigate } from 'react-router-dom';
import CallScreen from '../components/CallScreen';

const CallPage = () => {
  const navigate = useNavigate();

  return (
    <CallScreen onEndCall={() => navigate('/')} />
  );
};

export default CallPage;

