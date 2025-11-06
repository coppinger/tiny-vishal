'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import pb from '@/lib/pocketbase';
import { Experiment, CheckIn } from '@/types';
import { EXPERIMENT_TYPES, STATUS_COLORS } from '@/lib/constants';
import { formatDateForDisplay, getDaysBetween, getToday, calculateProgress } from '@/lib/date-utils';

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [experiments, setExperiments] = useState<Experiment[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    // Check if user is authenticated
    if (!pb.authStore.isValid) {
      router.push('/');
      return;
    }

    setUser(pb.authStore.model);
    loadExperiments();
  }, [router]);

  const loadExperiments = async () => {
    try {
      setLoading(true);
      const records = await pb.collection('experiments').getFullList<Experiment>({
        sort: '-created',
        filter: `userId = "${pb.authStore.model?.id}"`,
        expand: 'checkIns',
      });
      setExperiments(records);
    } catch (error) {
      console.error('Error loading experiments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    pb.authStore.clear();
    router.push('/');
  };

  const getExperimentTypeInfo = (type: string) => {
    return EXPERIMENT_TYPES.find((t) => t.type === type);
  };

  const calculateExperimentStats = (experiment: Experiment) => {
    const today = getToday();
    const startDate = new Date(experiment.startDate);
    const endDate = new Date(experiment.endDate);

    const totalDays = experiment.durationDays;
    const daysPassed = Math.min(getDaysBetween(startDate, today), totalDays);
    const daysRemaining = Math.max(0, getDaysBetween(today, endDate));

    // In a real app, we'd fetch check-ins to calculate this
    const completedDays = 0; // Placeholder

    return {
      totalDays,
      daysPassed,
      daysRemaining,
      completedDays,
      progress: calculateProgress(daysPassed, totalDays),
    };
  };

  const activeExperiments = experiments.filter((exp) => exp.status === 'active');
  const pastExperiments = experiments.filter((exp) => ['completed', 'abandoned', 'archived'].includes(exp.status));

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Tiny Vishal</h1>
              {user && (
                <p className="text-sm text-gray-600">Welcome back, {user.name || user.email}!</p>
              )}
            </div>
            <div className="flex items-center gap-4">
              <Link href="/experiments/new">
                <Button>+ New Experiment</Button>
              </Link>
              <Button variant="ghost" onClick={handleSignOut}>
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {loading ? (
          <div className="text-center py-12">
            <p className="text-gray-600">Loading your experiments...</p>
          </div>
        ) : (
          <>
            {/* Active Experiments Section */}
            <section className="mb-12">
              <h2 className="text-xl font-semibold mb-4 text-gray-900">Active Experiments</h2>

              {activeExperiments.length === 0 ? (
                <Card>
                  <CardContent className="text-center py-12">
                    <div className="mb-4 text-4xl">🔬</div>
                    <h3 className="text-lg font-semibold mb-2">Ready to start your first experiment?</h3>
                    <p className="text-gray-600 mb-4">
                      Begin your journey of curiosity-driven discovery
                    </p>
                    <Link href="/experiments/new">
                      <Button>Create Your First Experiment</Button>
                    </Link>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {activeExperiments.map((experiment) => {
                    const typeInfo = getExperimentTypeInfo(experiment.type);
                    const stats = calculateExperimentStats(experiment);

                    return (
                      <Link key={experiment.id} href={`/experiments/${experiment.id}`}>
                        <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                          <CardHeader>
                            <div className="flex items-start justify-between mb-2">
                              <Badge className={typeInfo?.color}>
                                {typeInfo?.icon} {typeInfo?.name}
                              </Badge>
                              <Badge variant="outline" className={STATUS_COLORS[experiment.status]}>
                                {experiment.status}
                              </Badge>
                            </div>
                            <CardTitle className="text-lg">{experiment.title}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            {experiment.description && (
                              <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                                {experiment.description}
                              </p>
                            )}

                            <div className="space-y-3">
                              <div>
                                <div className="flex justify-between text-sm mb-1">
                                  <span className="text-gray-600">Progress</span>
                                  <span className="font-medium">
                                    Day {stats.daysPassed} of {stats.totalDays}
                                  </span>
                                </div>
                                <Progress value={stats.progress} />
                              </div>

                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Days remaining</span>
                                <span className="font-medium">{stats.daysRemaining}</span>
                              </div>

                              <div className="pt-2">
                                <Button className="w-full" size="sm">
                                  Check in today
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      </Link>
                    );
                  })}
                </div>
              )}
            </section>

            {/* Past Experiments Section */}
            {pastExperiments.length > 0 && (
              <section>
                <h2 className="text-xl font-semibold mb-4 text-gray-900">Past Experiments</h2>
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {pastExperiments.slice(0, 6).map((experiment) => {
                    const typeInfo = getExperimentTypeInfo(experiment.type);

                    return (
                      <Link key={experiment.id} href={`/experiments/${experiment.id}`}>
                        <Card className="hover:shadow-md transition-shadow cursor-pointer opacity-75">
                          <CardHeader>
                            <div className="flex items-start justify-between mb-2">
                              <Badge className={typeInfo?.color} variant="outline">
                                {typeInfo?.icon} {typeInfo?.name}
                              </Badge>
                              <Badge variant="outline" className={STATUS_COLORS[experiment.status]}>
                                {experiment.status}
                              </Badge>
                            </div>
                            <CardTitle className="text-base">{experiment.title}</CardTitle>
                          </CardHeader>
                          <CardContent>
                            <p className="text-sm text-gray-500">
                              {formatDateForDisplay(new Date(experiment.startDate))} - {formatDateForDisplay(new Date(experiment.endDate))}
                            </p>
                          </CardContent>
                        </Card>
                      </Link>
                    );
                  })}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
}
