import { useEffect, useState } from 'react';
import { assignmentAPI } from '../services/api';
import AssignmentCard from '../components/AssignmentCard';
import toast from 'react-hot-toast';

const AssignmentList = () => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        setLoading(true);
        const response = await assignmentAPI.getAll();
        setAssignments(response.data || []);
      } catch (error) {
        toast.error(error.message || 'Failed to load assignments');
        console.error('Error fetching assignments:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAssignments();
  }, []);

  if (loading) {
    return (
      <main className="main">
        <div className="container">
          <h1>Loading assignments...</h1>
        </div>
      </main>
    );
  }

  return (
    <main className="main">
      <div className="container">
        <h1 style={{ marginBottom: '2rem' }}>SQL Practice Assignments</h1>
        {assignments.length === 0 ? (
          <div className="card">
            <p>No assignments available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid--3-col">
            {assignments.map((assignment) => (
              <AssignmentCard key={assignment._id} assignment={assignment} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

export default AssignmentList;


