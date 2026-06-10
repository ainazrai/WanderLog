import { TravelEntry, JournalEntry, AIInsight, TravelPattern, Recommendation } from '../../types';
import { useMemo, useState } from 'react';
import {
  Brain,
  TrendingUp,
  MapPin,
  Sparkles,
  Calendar,
  BookOpen,
  BarChart2,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

interface InsightsPanelProps {
  travels: TravelEntry[];
  journals?: JournalEntry[];
}

const SECTION_IDS = ['memory-summary', 'travel-patterns', 'recommendations', 'reflections'] as const;
type SectionId = typeof SECTION_IDS[number];

export function InsightsPanel({ travels, journals = [] }: InsightsPanelProps) {
  const [openSection, setOpenSection] = useState<SectionId>('memory-summary');

  const toggle = (id: SectionId) => setOpenSection(prev => (prev === id ? prev : id));

  // --- Memory Summary ---
  const memorySummary = useMemo(() => {
    if (travels.length === 0) return null;

    const totalCountries = new Set(travels.map(t => t.country)).size;
    const totalDays = travels.reduce((sum, t) => sum + t.duration, 0);
    const avgRating = travels.reduce((sum, t) => sum + (t.rating || 0), 0) / travels.length;
    const topRated = [...travels].sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
    const mostRecent = [...travels].sort(
      (a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime()
    )[0];
    const uniqueCities = new Set(travels.map(t => t.city)).size;
    const totalBudget = travels.filter(t => t.budget).reduce((s, t) => s + (t.budget || 0), 0);
    const journalCount = journals.length;
    const totalPhotos = travels.reduce((s, t) => s + (t.photos?.length || 0), 0);

    return {
      totalCountries,
      totalCities: uniqueCities,
      totalTrips: travels.length,
      totalDays,
      avgRating: avgRating.toFixed(1),
      topRated,
      mostRecent,
      totalBudget,
      journalCount,
      totalPhotos,
    };
  }, [travels, journals]);

  // --- Travel Patterns ---
  const patterns = useMemo<TravelPattern[]>(() => {
    const detected: TravelPattern[] = [];
    if (travels.length < 2) return detected;

    // Seasonal
    const seasonCounts = travels.reduce((acc, t) => {
      const month = new Date(t.startDate).getMonth();
      const season =
        month >= 2 && month <= 4
          ? 'Spring'
          : month >= 5 && month <= 7
          ? 'Summer'
          : month >= 8 && month <= 10
          ? 'Autumn'
          : 'Winter';
      acc[season] = (acc[season] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const favoriteSeason = Object.entries(seasonCounts).sort((a, b) => b[1] - a[1])[0];
    if (favoriteSeason) {
      detected.push({
        type: 'Preferred Season',
        frequency: favoriteSeason[1],
        description: `You travel most in ${favoriteSeason[0]} (${favoriteSeason[1]} trips). Your adventures align with this season's energy.`,
      });
    }

    // Duration
    const avgDuration = travels.reduce((sum, t) => sum + t.duration, 0) / travels.length;
    const durationType =
      avgDuration < 5 ? 'short getaways' : avgDuration < 10 ? 'week-long trips' : 'extended stays';
    detected.push({
      type: 'Trip Length',
      frequency: Math.round(avgDuration),
      description: `You prefer ${durationType}, averaging ${avgDuration.toFixed(1)} days per trip. This suggests you ${
        avgDuration < 5
          ? 'love quick escapes'
          : avgDuration < 10
          ? 'balance depth with variety'
          : 'immerse yourself fully in each place'
      }.`,
    });

    // Region diversity
    const countryCounts = travels.reduce((acc, t) => {
      acc[t.country] = (acc[t.country] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const topCountry = Object.entries(countryCounts).sort((a, b) => b[1] - a[1])[0];
    if (topCountry && topCountry[1] > 1) {
      detected.push({
        type: 'Return Traveler',
        frequency: topCountry[1],
        description: `You've visited ${topCountry[0]} ${topCountry[1]} times — a sign you truly love it there. Revisiting shows depth over breadth.`,
      });
    }

    // Budget style
    const tripsWithBudget = travels.filter(t => t.budget && t.budget > 0);
    if (tripsWithBudget.length > 0) {
      const avgBudget =
        tripsWithBudget.reduce((sum, t) => sum + (t.budget || 0), 0) / tripsWithBudget.length;
      const budgetType =
        avgBudget < 1000 ? 'budget-savvy' : avgBudget < 4000 ? 'mid-range' : 'premium';
      detected.push({
        type: 'Spending Style',
        frequency: Math.round(avgBudget),
        description: `Your ${budgetType} travel style averages ${avgBudget.toFixed(0)} per trip in your local currency. You get great value for your investment.`,
      });
    }

    // Tags pattern
    const allTags = travels.flatMap(t => t.tags || []);
    const tagCounts = allTags.reduce((acc, tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const topTags = Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([tag]) => tag);
    if (topTags.length > 0) {
      detected.push({
        type: 'Travel Interests',
        frequency: topTags.length,
        description: `Your top interests are: ${topTags.join(', ')}. These themes define the kind of traveler you are.`,
      });
    }

    return detected;
  }, [travels]);

  // --- Recommendations ---
  const recommendations = useMemo<Recommendation[]>(() => {
    const recs: Recommendation[] = [];

    if (travels.length === 0) {
      return [
        {
          destination: 'Kyoto',
          country: 'Japan',
          reason: 'A timeless blend of ancient temples, cherry blossoms, and tea culture — perfect for first explorers.',
          confidence: 0.92,
          bestTime: 'March–May or October–November',
        },
        {
          destination: 'Lisbon',
          country: 'Portugal',
          reason: 'Sunny coastal city with world-class pastries, trams, and affordable elegance.',
          confidence: 0.88,
          bestTime: 'April–October',
        },
      ];
    }

    const visited = new Set(travels.map(t => t.country));
    const tags = travels.flatMap(t => t.tags || []);
    const hasBeach = tags.includes('beach');
    const hasCulture = tags.includes('culture');
    const hasAdventure = tags.includes('adventure');
    const hasFood = tags.includes('food');
    const hasNature = tags.includes('nature');

    const candidates: Recommendation[] = [
      {
        destination: 'Kyoto',
        country: 'Japan',
        reason: 'Ancient temples, world-class food, and serene gardens make it ideal for culture & food lovers.',
        confidence: 0.94,
        bestTime: 'March–May or October–November',
        tags: ['culture', 'food'],
      },
      {
        destination: 'Bali',
        country: 'Indonesia',
        reason: 'Stunning rice terraces, beaches, and spiritual culture — a haven for beach and adventure seekers.',
        confidence: 0.91,
        bestTime: 'April–October',
        tags: ['beach', 'adventure', 'culture'],
      },
      {
        destination: 'Rome',
        country: 'Italy',
        reason: 'Millennia of history layered with incredible cuisine — a must for culture and food enthusiasts.',
        confidence: 0.95,
        bestTime: 'April–June or September–October',
        tags: ['culture', 'food'],
      },
      {
        destination: 'Queenstown',
        country: 'New Zealand',
        reason: 'The adventure capital of the world, surrounded by dramatic alpine and lake scenery.',
        confidence: 0.89,
        bestTime: 'December–February (Summer)',
        tags: ['adventure', 'nature'],
      },
      {
        destination: 'Penang',
        country: 'Malaysia',
        reason: 'A UNESCO heritage city with legendary street food, diverse culture, and beach escapes nearby.',
        confidence: 0.9,
        bestTime: 'November–March',
        tags: ['food', 'culture', 'beach'],
      },
      {
        destination: 'Santorini',
        country: 'Greece',
        reason: 'Iconic sunsets, crystal-clear Aegean waters, and whitewashed cliffside villages.',
        confidence: 0.87,
        bestTime: 'May–October',
        tags: ['beach', 'culture'],
      },
      {
        destination: 'Patagonia',
        country: 'Chile',
        reason: 'Raw wilderness, glaciers, and trekking for nature lovers craving true solitude.',
        confidence: 0.85,
        bestTime: 'November–March',
        tags: ['nature', 'adventure'],
      },
      {
        destination: 'Marrakech',
        country: 'Morocco',
        reason: 'Labyrinthine medinas, spice markets, and rooftop riads — a feast for the senses.',
        confidence: 0.86,
        bestTime: 'March–May or September–November',
        tags: ['culture', 'food'],
      },
    ];

    for (const rec of candidates) {
      if (visited.has(rec.country)) continue;
      const recTags = (rec as any).tags as string[] | undefined;
      const relevance = recTags
        ? recTags.filter(
            t =>
              (t === 'beach' && hasBeach) ||
              (t === 'culture' && hasCulture) ||
              (t === 'adventure' && hasAdventure) ||
              (t === 'food' && hasFood) ||
              (t === 'nature' && hasNature)
          ).length
        : 0;
      recs.push({ ...rec, confidence: Math.min(0.99, rec.confidence + relevance * 0.02) });
    }

    return recs.sort((a, b) => b.confidence - a.confidence).slice(0, 5);
  }, [travels]);

  // --- Memory Reflections ---
  const reflections = useMemo<AIInsight[]>(() => {
    const out: AIInsight[] = [];
    if (travels.length === 0) return out;

    const topRated = [...travels].sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
    if (topRated?.rating) {
      out.push({
        id: 'ref-1',
        type: 'reflection',
        title: `✨ Your Most Treasured Memory`,
        content: `${topRated.city}, ${topRated.country} earned your highest rating of ${topRated.rating}/5 stars. ${
          topRated.description
            ? `You wrote: "${topRated.description.slice(0, 200)}${topRated.description.length > 200 ? '...' : ''}"`
            : 'That trip clearly left a lasting impression on you.'
        }`,
        generatedAt: new Date().toISOString(),
        relatedTravelIds: [topRated.id],
      });
    }

    const longestTrip = [...travels].sort((a, b) => b.duration - a.duration)[0];
    if (longestTrip && longestTrip.duration > 5) {
      out.push({
        id: 'ref-2',
        type: 'reflection',
        title: `⏳ Deepest Dive`,
        content: `Your longest adventure was ${longestTrip.duration} days in ${longestTrip.city}, ${longestTrip.country}. Extended trips like this create the richest memories — you had time to slow down and truly belong.`,
        generatedAt: new Date().toISOString(),
        relatedTravelIds: [longestTrip.id],
      });
    }

    if (journals.length > 0) {
      const latestJournal = [...journals].sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      )[0];
      out.push({
        id: 'ref-3',
        type: 'reflection',
        title: `📖 From Your Journal`,
        content: `Your most recent entry "${latestJournal.title}" captures a moment in time that future-you will cherish. You've written ${journals.length} journal ${journals.length === 1 ? 'entry' : 'entries'} — keep going.`,
        generatedAt: new Date().toISOString(),
      });
    }

    const allTags = travels.flatMap(t => t.tags || []);
    const tagCounts = allTags.reduce((acc, tag) => {
      acc[tag] = (acc[tag] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    const topTag = Object.entries(tagCounts).sort((a, b) => b[1] - a[1])[0];
    if (topTag) {
      out.push({
        id: 'ref-4',
        type: 'reflection',
        title: `🧭 Your Travel Identity`,
        content: `The word that best describes your travels is "${topTag[0]}" — appearing across ${topTag[1]} of your trips. This isn't a coincidence; it's who you are as a traveler. Lean into it.`,
        generatedAt: new Date().toISOString(),
      });
    }

    return out;
  }, [travels, journals]);

  if (travels.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-3 mb-2">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
            <Brain className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="font-semibold text-xl">AI Travel Insights</h3>
            <p className="text-sm text-gray-500">Personalized analysis of your travel journey</p>
          </div>
        </div>
        <div className="text-center py-16 bg-gray-50 rounded-xl border border-dashed border-gray-300">
          <Brain className="w-14 h-14 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-500 text-lg mb-1">No data yet</p>
          <p className="text-gray-400 text-sm">Add your first travel log to unlock AI insights.</p>
        </div>
      </div>
    );
  }

  const sections: { id: SectionId; label: string; icon: React.ReactNode; color: string }[] = [
    {
      id: 'memory-summary',
      label: 'Memory Summary',
      icon: <Sparkles className="w-5 h-5" />,
      color: 'text-yellow-600',
    },
    {
      id: 'travel-patterns',
      label: 'Travel Pattern Analysis',
      icon: <BarChart2 className="w-5 h-5" />,
      color: 'text-blue-600',
    },
    {
      id: 'recommendations',
      label: 'Next Destination Recommendations',
      icon: <MapPin className="w-5 h-5" />,
      color: 'text-green-600',
    },
    {
      id: 'reflections',
      label: 'AI Memory Reflection',
      icon: <BookOpen className="w-5 h-5" />,
      color: 'text-purple-600',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center space-x-3 mb-2">
        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
          <Brain className="w-6 h-6 text-white" />
        </div>
        <div>
          <h3 className="font-semibold text-xl">AI Travel Insights</h3>
          <p className="text-sm text-gray-500">Personalized analysis of your travel journey</p>
        </div>
      </div>

      {/* Accordion sections */}
      {sections.map(section => (
        <div key={section.id} className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">
          <button
            onClick={() => toggle(section.id)}
            className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
          >
            <div className={`flex items-center space-x-3 ${section.color}`}>
              {section.icon}
              <span className="font-semibold text-gray-800">{section.label}</span>
            </div>
            {openSection === section.id ? (
              <ChevronUp className="w-5 h-5 text-gray-400" />
            ) : (
              <ChevronDown className="w-5 h-5 text-gray-400" />
            )}
          </button>

          {openSection === section.id && (
            <div className="px-5 pb-5 border-t border-gray-100">
              {/* Memory Summary */}
              {section.id === 'memory-summary' && memorySummary && (
                <div className="space-y-4 pt-4">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { label: 'Countries', value: memorySummary.totalCountries },
                      { label: 'Cities', value: memorySummary.totalCities },
                      { label: 'Trips', value: memorySummary.totalTrips },
                      { label: 'Days Traveled', value: memorySummary.totalDays },
                    ].map(stat => (
                      <div key={stat.label} className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-3 text-center border border-purple-100">
                        <div className="text-2xl font-bold text-purple-700">{stat.value}</div>
                        <div className="text-xs text-gray-500 mt-0.5">{stat.label}</div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-100">
                    <p className="text-gray-700 text-sm leading-relaxed">
                      You've explored <strong>{memorySummary.totalCountries} {memorySummary.totalCountries === 1 ? 'country' : 'countries'}</strong> across <strong>{memorySummary.totalTrips} trips</strong>, spending <strong>{memorySummary.totalDays} days</strong> discovering the world. Your average rating is <strong>{memorySummary.avgRating}/5</strong> — a testament to the quality of your adventures.
                      {memorySummary.journalCount > 0 && ` You've captured ${memorySummary.journalCount} journal ${memorySummary.journalCount === 1 ? 'entry' : 'entries'} along the way.`}
                      {memorySummary.totalPhotos > 0 && ` Your gallery holds ${memorySummary.totalPhotos} photos from these journeys.`}
                    </p>
                  </div>
                  {memorySummary.mostRecent && (
                    <div className="flex items-start space-x-3 p-4 bg-white border border-gray-200 rounded-lg">
                      <Calendar className="w-5 h-5 text-gray-400 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-gray-700">Most Recent Trip</p>
                        <p className="text-sm text-gray-500">
                          {memorySummary.mostRecent.city}, {memorySummary.mostRecent.country} —{' '}
                          {new Date(memorySummary.mostRecent.startDate).toLocaleDateString('en-US', {
                            month: 'long',
                            year: 'numeric',
                          })}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Travel Patterns */}
              {section.id === 'travel-patterns' && (
                <div className="space-y-3 pt-4">
                  {patterns.length === 0 ? (
                    <p className="text-gray-500 text-sm">Add more trips to reveal your travel patterns.</p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {patterns.map((pattern, i) => (
                        <div key={i} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-semibold text-gray-800 text-sm">{pattern.type}</span>
                            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">
                              {pattern.frequency}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600">{pattern.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Recommendations */}
              {section.id === 'recommendations' && (
                <div className="space-y-3 pt-4">
                  {recommendations.map((rec, i) => (
                    <div key={i} className="bg-white border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow">
                      <div className="flex items-start justify-between mb-1">
                        <div>
                          <h5 className="font-semibold text-gray-900">
                            {rec.destination}, {rec.country}
                          </h5>
                          <div className="flex items-center space-x-2 mt-1">
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                              {Math.round(rec.confidence * 100)}% match
                            </span>
                            {rec.bestTime && (
                              <span className="flex items-center space-x-1 text-xs text-gray-500">
                                <Calendar className="w-3 h-3" />
                                <span>{rec.bestTime}</span>
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-2xl font-bold text-gray-200">#{i + 1}</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-2">{rec.reason}</p>
                    </div>
                  ))}
                </div>
              )}

              {/* Memory Reflections */}
              {section.id === 'reflections' && (
                <div className="space-y-3 pt-4">
                  {reflections.length === 0 ? (
                    <p className="text-gray-500 text-sm">Add more trips and journals to unlock reflections.</p>
                  ) : (
                    reflections.map(reflection => (
                      <div
                        key={reflection.id}
                        className="bg-gradient-to-r from-purple-50 to-indigo-50 rounded-lg p-4 border border-purple-100"
                      >
                        <h5 className="font-semibold text-purple-900 mb-2">{reflection.title}</h5>
                        <p className="text-sm text-gray-700 leading-relaxed">{reflection.content}</p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
