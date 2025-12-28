import { useNavigate } from 'react-router-dom';
import clsx from 'clsx';

const AssignmentCard = ({ assignment }) => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate(`/assignment/${assignment._id}`);
  };

  return (
    <div className="assignment-card" onClick={handleClick}>
      <div className="assignment-card__header">
        <h3 className="assignment-card__title">{assignment.title}</h3>
        <span
          className={clsx(
            'assignment-card__badge',
            `assignment-card__badge--${assignment.difficulty}`
          )}
        >
          {assignment.difficulty}
        </span>
      </div>
      <p className="assignment-card__description">{assignment.description}</p>
      {assignment.tags && assignment.tags.length > 0 && (
        <div className="assignment-card__tags">
          {assignment.tags.map((tag, index) => (
            <span key={index} className="assignment-card__tag">
              {tag}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default AssignmentCard;


