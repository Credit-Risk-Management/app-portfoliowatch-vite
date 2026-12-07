import { useNavigate } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import DetailSectionCard from '@src/components/global/DetailSectionCard/DetailSectionCard';
import { WatchScoreLegend } from '@src/components/views/Dashboard/_components';
import { $managerDetail } from '@src/signals';
import * as consts from '../_helpers/managerDetail.consts';
import * as events from '../_helpers/managerDetail.events';

const WatchScoreCountChart = () => {
  const navigate = useNavigate();
  const { metrics, manager } = $managerDetail.value;

  return (
    <DetailSectionCard title="Loans by WATCH Score (Count)" className="h-100">
      <ResponsiveContainer width="100%" height={240}>
        <PieChart>
          <Pie
            data={metrics.watchScoreCountData || []}
            cx="50%"
            cy="50%"
            labelLine={false}
            fill="#8884d8"
            dataKey="value"
            onClick={(data) => events.handlePieClick(data, navigate)}
            style={{ cursor: 'pointer' }}
            stroke="#000"
            strokeWidth={1}
            label={false}
          >
            {(metrics.watchScoreCountData || []).map((entry, index) => (
              <Cell key={`cell-${index}`} fill={consts.getWatchScoreColor(entry.rating)} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
      <WatchScoreLegend
        data={metrics.watchScoreCountData || []}
        metric="count"
        relationshipManagerId={manager?.id}
      />
    </DetailSectionCard>
  );
};

export default WatchScoreCountChart;
