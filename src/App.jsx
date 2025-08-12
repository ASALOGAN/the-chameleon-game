// import reactLogo from './assets/react.svg'
// import viteLogo from '/vite.svg'
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import "./App.css";

// Pages
import LobbyPage from "./components/Lobby/LobbyPage";
import GameRoom from "./components/GameRoom/GameRoom";
import HowToPlay from "./components/HowToPlay/HowToPlay";


const App = () => {


  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/lobby" />} />
        <Route path="/lobby" element={<LobbyPage />} />
        <Route path="/game-room/:gameId/:userId" element={<GameRoom />} />
        <Route path="/how-to-play" element={<HowToPlay />} />
        <Route path="*" element={<Navigate to="/lobby" />} />
      </Routes>
    </Router>
  );
};

export default App;