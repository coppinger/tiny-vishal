'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import pb from '@/lib/pocketbase';
import { Experiment, CheckIn, CheckInMood } from '@/types';
import { EXPERIMENT_TYPES, STATUS_COLORS, MOOD_OPTIONS } from '@/lib/constants';
import { formatDateForDisplay, getDaysBetween, getToday, formatDate, calculateProgress } from '@/lib/date-utils';

export default function ExperimentDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [experiment, setExperiment] = useState<Experiment | null>(null);
  const [checkIns, setCheckIns] = useState<CheckIn[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkInLoading, setCheckInLoading] = useState(false);

  // Check-in form state
  const [showCheckInForm, setShowCheckInForm] = useState(false);
  const [checkInNote, setCheckInNote] = useState('');
  const [checkInMood, setCheckInMood] = useState<CheckInMood | undefined>(undefined);
  const [checkInCompleted, setCheckInCompleted] = useState(true);
  const [hasCheckedInToday, setHasCheckedInToday] = useState(false);

  useEffect(() => {
    if (!pb.authStore.isValid) {
      router.push('/');
      return;
    }

    loadExperiment();
  }, [params.id, router]);

  const loadExperiment = async () => {
    try {
      setLoading(true);
      const exp = await pb.collection('experiments').getOne<Experiment>(params.id as string);

      // Check if user owns this experiment
      if (exp.userId !== pb.authStore.model?.id) {
        router.push('/dashboard');
        return;
      }

      setExperiment(exp);

      // Load check-ins
      const checkInsRecords = await pb.collection('checkIns').getFullList<CheckIn>({
        filter: `experimentId = "${params.id}"`,
        sort: '-date',
      });
      setCheckIns(checkInsRecords);

      // Check if already checked in today
      const today = formatDate(getToday());
      const todayCheckIn = checkInsRecords.find((ci) => ci.date === today);
      setHasCheckedInToday(!!todayCheckIn);
    } catch (error) {
      console.error('Error loading experiment:', error);
      router.push('/dashboard');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckIn = async () => {
    if (!experiment) return;

    setCheckInLoading(true);
    try {
      await pb.collection('checkIns').create({
        experimentId: experiment.id,
        date: formatDate(getToday()),
        note: checkInNote || undefined,
        mood: checkInMood || undefined,
        completed: checkInCompleted,
      });

      // Reset form
      setCheckInNote('');
      setCheckInMood(undefined);
      setCheckInCompleted(true);
      setShowCheckInForm(false);

      // Reload experiment
      await loadExperiment();
    } catch (error) {
      console.error('Error creating check-in:', error);
      alert('Failed to create check-in. Please try again.');
    } finally {
      setCheckInLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus: string) => {
    if (!experiment) return;

    try {
      await pb.collection('experiments').update(experiment.id, {
        status: newStatus,
      });
      await loadExperiment();
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update status. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <p className="text-gray-600">Loading experiment...</p>
      </div>
    );
  }

  if (!experiment) {
    return null;
  }

  const typeInfo = EXPERIMENT_TYPES.find((t) => t.type === experiment.type);
  const today = getToday();
  const startDate = new Date(experiment.startDate);
  const endDate = new Date(experiment.endDate);

  const totalDays = experiment.durationDays;
  const daysPassed = Math.min(getDaysBetween(startDate, today), totalDays);
  const daysRemaining = Math.max(0, getDaysBetween(today, endDate));
  const completedCheckIns = checkIns.filter((ci) => ci.completed).length;
  const completionRate = calculateProgress(completedCheckIns, daysPassed);

  // Calculate streak
  const sortedCheckIns = [...checkIns].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  let currentStreak = 0;
  let checkDate = getToday();

  for (const checkIn of sortedCheckIns) {
    const ciDate = new Date(checkIn.date);
    if (formatDate(ciDate) === formatDate(checkDate)) {
      currentStreak++;
      checkDate.setDate(checkDate.getDate() - 1);
    } else {
      break;
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Link href="/dashboard" className="text-sm text-gray-600 hover:text-gray-900">
            ← Back to Dashboard
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Column - Main Info */}
          <div className="lg:col-span-2 space-y-6">
            {/* Experiment Header */}
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between mb-2">
                  <Badge className={typeInfo?.color}>
                    {typeInfo?.icon} {typeInfo?.name}
                  </Badge>
                  <Badge variant="outline" className={STATUS_COLORS[experiment.status]}>
                    {experiment.status}
                  </Badge>
                </div>
                <CardTitle className="text-2xl">{experiment.title}</CardTitle>
                {experiment.description && (
                  <CardDescription className="text-base">{experiment.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Overall Progress</span>
                      <span className="font-medium">
                        Day {daysPassed} of {totalDays}
                      </span>
                    </div>
                    <Progress value={calculateProgress(daysPassed, totalDays)} />
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <p className="text-2xl font-bold text-gray-900">{daysRemaining}</p>
                      <p className="text-sm text-gray-600">Days Left</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-900">{completionRate}%</p>
                      <p className="text-sm text-gray-600">Completion</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-gray-900">{currentStreak}</p>
                      <p className="text-sm text-gray-600">Day Streak</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Today's Check-In */}
            {experiment.status === 'active' && (
              <Card>
                <CardHeader>
                  <CardTitle>Today's Check-In</CardTitle>
                  <CardDescription>
                    {hasCheckedInToday
                      ? "You've already checked in today! 🎉"
                      : 'How did your experiment go today?'}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {hasCheckedInToday ? (
                    <div className="text-center py-6">
                      <div className="text-4xl mb-2">✅</div>
                      <p className="text-gray-600">Come back tomorrow to check in again</p>
                    </div>
                  ) : !showCheckInForm ? (
                    <Button onClick={() => setShowCheckInForm(true)} className="w-full">
                      Check In Now
                    </Button>
                  ) : (
                    <div className="space-y-4">
                      <div>
                        <Label>Did you do your experiment today?</Label>
                        <div className="flex gap-2 mt-2">
                          <Button
                            variant={checkInCompleted ? 'default' : 'outline'}
                            onClick={() => setCheckInCompleted(true)}
                            className="flex-1"
                          >
                            Yes
                          </Button>
                          <Button
                            variant={!checkInCompleted ? 'default' : 'outline'}
                            onClick={() => setCheckInCompleted(false)}
                            className="flex-1"
                          >
                            No
                          </Button>
                        </div>
                      </div>

                      <div>
                        <Label>How are you feeling? (optional)</Label>
                        <div className="grid grid-cols-4 gap-2 mt-2">
                          {MOOD_OPTIONS.map((mood) => (
                            <Button
                              key={mood.value}
                              variant={checkInMood === mood.value ? 'default' : 'outline'}
                              onClick={() => setCheckInMood(mood.value as CheckInMood)}
                              className="h-16 flex flex-col gap-1"
                            >
                              <span className="text-2xl">{mood.emoji}</span>
                              <span className="text-xs">{mood.label}</span>
                            </Button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <Label htmlFor="note">Notes (optional)</Label>
                        <Textarea
                          id="note"
                          placeholder="What did you notice? What did you learn?"
                          value={checkInNote}
                          onChange={(e) => setCheckInNote(e.target.value)}
                          maxLength={300}
                          rows={3}
                        />
                        <p className="text-xs text-gray-500 text-right mt-1">
                          {checkInNote.length}/300
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          onClick={() => setShowCheckInForm(false)}
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                        <Button
                          onClick={handleCheckIn}
                          disabled={checkInLoading}
                          className="flex-1"
                        >
                          {checkInLoading ? 'Saving...' : 'Save Check-In'}
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Check-In History */}
            <Card>
              <CardHeader>
                <CardTitle>Check-In History</CardTitle>
                <CardDescription>
                  {checkIns.length} total check-in{checkIns.length !== 1 ? 's' : ''}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {checkIns.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    No check-ins yet. Start your first one today!
                  </div>
                ) : (
                  <div className="space-y-4">
                    {checkIns.map((checkIn) => (
                      <div
                        key={checkIn.id}
                        className="border-l-4 border-gray-200 pl-4 py-2"
                      >
                        <div className="flex justify-between items-start mb-1">
                          <p className="font-medium">
                            {formatDateForDisplay(new Date(checkIn.date))}
                          </p>
                          <div className="flex gap-2">
                            {checkIn.completed ? (
                              <Badge variant="outline" className="bg-green-50 text-green-700">
                                ✓ Completed
                              </Badge>
                            ) : (
                              <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                                Skipped
                              </Badge>
                            )}
                            {checkIn.mood && (
                              <Badge variant="outline">
                                {MOOD_OPTIONS.find((m) => m.value === checkIn.mood)?.emoji}{' '}
                                {checkIn.mood}
                              </Badge>
                            )}
                          </div>
                        </div>
                        {checkIn.note && (
                          <p className="text-sm text-gray-600">{checkIn.note}</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-6">
            {/* Experiment Info */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Experiment Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-600">Started</p>
                  <p className="font-medium">{formatDateForDisplay(startDate)}</p>
                </div>
                <div>
                  <p className="text-gray-600">Ends</p>
                  <p className="font-medium">{formatDateForDisplay(endDate)}</p>
                </div>
                <div>
                  <p className="text-gray-600">Duration</p>
                  <p className="font-medium">{totalDays} days</p>
                </div>
              </CardContent>
            </Card>

            {/* Actions */}
            {experiment.status === 'active' && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Actions</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleUpdateStatus('completed')}
                  >
                    Mark as Completed
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => handleUpdateStatus('abandoned')}
                  >
                    Abandon Experiment
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Insights */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Insights</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <div>
                  <p className="text-gray-600">What have you learned so far?</p>
                  <p className="text-gray-500 italic mt-2">
                    Reflection helps you make sense of your experiences and discover patterns.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
