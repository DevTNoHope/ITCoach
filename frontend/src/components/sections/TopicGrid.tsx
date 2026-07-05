import TopicCard from './TopicCard'
import type { Topic } from '../../types/topic'

interface TopicGridProps {
  topics: Topic[]
  onTopicClick?: (topic: Topic) => void
}

export default function TopicGrid({ topics, onTopicClick }: TopicGridProps) {
  return (
    <div className="flex flex-wrap gap-2.5 md:gap-3 justify-center">
      {topics.map((topic) => (
        <TopicCard
          key={topic.id}
          topic={topic}
          onClick={() => onTopicClick?.(topic)}
        />
      ))}
    </div>
  )
}
