import { useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Sector } from 'recharts';

export default function QuizResultDonut({ correct, incorrect }) {
  const [activeIndex, setActiveIndex] = useState(-1);

  const data = [
    { name: 'Correct', value: correct, color: '#0052CC', radius: '50px' },   // Green
    { name: 'Incorrect', value: incorrect, color: '#FF4E4C', radius: '50px' } // Red
  ];

  // Custom active shape to expand slice slightly on hover
  const renderActiveShape = (props) => {
    const { cx, cy, innerRadius, outerRadius, startAngle, endAngle, fill } = props;
    return (
      <g>
        <Sector
          cx={cx}
          cy={cy}
          innerRadius={innerRadius - 2}
          outerRadius={outerRadius + 6}
          cornerRadius={5}
          startAngle={startAngle}
          endAngle={endAngle}
          fill={fill}
        />
      </g>
    );
  };

  return (
    <div style={{ width: '100%', height: 100, position: 'relative' }}>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            activeIndex={activeIndex}
            activeShape={renderActiveShape}
            data={data}
            cx="50%"
            cy="50%"
            innerRadius="40%"
            outerRadius="85%"
            cornerRadius={5}
            paddingAngle={2}
            startAngle={90}
            endAngle={-270}
            dataKey="value"
            onMouseEnter={(_, index) => setActiveIndex(index)}
            onMouseLeave={() => setActiveIndex(-1)}
          >
            {data.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={entry.color} 
                style={{ cursor: 'pointer', outline: 'none' }}
              />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>

    </div>
  );
}