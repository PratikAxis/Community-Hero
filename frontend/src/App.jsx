import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { RoleSelector } from './pages/citizen/RoleSelector';
import { Feed } from './pages/citizen/Feed';
import { IssueTracker } from './pages/citizen/IssueTracker';
import { Queue } from './pages/officer/Queue';
import { Analytics } from './pages/officer/Analytics';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<RoleSelector />} />
        <Route path="/feed" element={<Feed />} />
        <Route path="/track" element={<IssueTracker />} />
        <Route path="/track/:ticketId" element={<IssueTracker />} />
        <Route path="/queue" element={<Queue />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
