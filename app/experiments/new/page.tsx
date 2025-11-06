'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import pb from '@/lib/pocketbase';
import { ExperimentType } from '@/types';
import { EXPERIMENT_TYPES, DURATION_PRESETS } from '@/lib/constants';
import { calculateEndDate, formatDate, formatDateForDisplay, getToday } from '@/lib/date-utils';

type Step = 1 | 2 | 3 | 4;

export default function NewExperimentPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Form data
  const [type, setType] = useState<ExperimentType | ''>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [durationDays, setDurationDays] = useState(7);
  const [customDuration, setCustomDuration] = useState(false);

  const handleNext = () => {
    if (currentStep < 4) {
      setCurrentStep((currentStep + 1) as Step);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep((currentStep - 1) as Step);
    }
  };

  const handleTypeSelect = (selectedType: ExperimentType) => {
    setType(selectedType);
    handleNext();
  };

  const handleDurationSelect = (days: number) => {
    setDurationDays(days);
    setCustomDuration(false);
    handleNext();
  };

  const handleSubmit = async () => {
    setError('');
    setLoading(true);

    try {
      const startDate = getToday();
      const endDate = calculateEndDate(startDate, durationDays);

      const experiment = await pb.collection('experiments').create({
        userId: pb.authStore.model?.id,
        type,
        title,
        description: description || undefined,
        durationDays,
        startDate: formatDate(startDate),
        endDate: formatDate(endDate),
        status: 'active',
      });

      router.push(`/experiments/${experiment.id}`);
    } catch (err: any) {
      console.error('Error creating experiment:', err);
      setError(err.message || 'Failed to create experiment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const startDate = getToday();
  const endDate = calculateEndDate(startDate, durationDays);
  const selectedTypeInfo = EXPERIMENT_TYPES.find((t) => t.type === type);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex justify-between items-center">
            <div>
              <Link href="/dashboard" className="text-sm text-gray-600 hover:text-gray-900">
                ← Back to Dashboard
              </Link>
              <h1 className="text-2xl font-bold text-gray-900 mt-1">Create New Experiment</h1>
            </div>
            <div className="text-sm text-gray-600">
              Step {currentStep} of 4
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Step 1: Choose Type */}
        {currentStep === 1 && (
          <div>
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold mb-2">What type of experiment?</h2>
              <p className="text-gray-600">Choose the category that best fits your experiment</p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {EXPERIMENT_TYPES.map((expType) => (
                <Card
                  key={expType.type}
                  className="cursor-pointer hover:shadow-lg transition-all hover:scale-105"
                  onClick={() => handleTypeSelect(expType.type)}
                >
                  <CardHeader>
                    <div className="text-4xl mb-2">{expType.icon}</div>
                    <CardTitle>{expType.name}</CardTitle>
                    <CardDescription>{expType.description}</CardDescription>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Title & Description */}
        {currentStep === 2 && (
          <div>
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold mb-2">Describe your experiment</h2>
              <p className="text-gray-600">Keep it specific and actionable</p>
            </div>

            <Card>
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-2">
                  <Label htmlFor="title">Experiment Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g., 'Morning pages every day' or 'No social media before noon'"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    maxLength={100}
                    required
                  />
                  <p className="text-xs text-gray-500 text-right">{title.length}/100 characters</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description (optional)</Label>
                  <Textarea
                    id="description"
                    placeholder="What are you curious about? What do you want to learn?"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    maxLength={500}
                    rows={4}
                  />
                  <p className="text-xs text-gray-500 text-right">{description.length}/500 characters</p>
                </div>

                <div className="bg-blue-50 p-4 rounded-md">
                  <p className="text-sm text-blue-900">💡 Tip: Keep it specific and actionable</p>
                </div>

                <div className="flex gap-4">
                  <Button variant="outline" onClick={handleBack} className="flex-1">
                    Back
                  </Button>
                  <Button onClick={handleNext} disabled={!title.trim()} className="flex-1">
                    Next
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 3: Duration */}
        {currentStep === 3 && (
          <div>
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold mb-2">How long will you experiment?</h2>
              <p className="text-gray-600">Shorter experiments are easier to complete</p>
            </div>

            <Card>
              <CardContent className="pt-6 space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {DURATION_PRESETS.map((preset) => (
                    <Button
                      key={preset.value}
                      variant={durationDays === preset.value && !customDuration ? 'default' : 'outline'}
                      className="h-20 text-lg"
                      onClick={() => handleDurationSelect(preset.value)}
                    >
                      {preset.label}
                    </Button>
                  ))}
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-gray-500">Or</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="customDuration">Custom duration (1-365 days)</Label>
                  <div className="flex gap-2">
                    <Input
                      id="customDuration"
                      type="number"
                      min={1}
                      max={365}
                      value={customDuration ? durationDays : ''}
                      onChange={(e) => {
                        const value = parseInt(e.target.value);
                        if (value >= 1 && value <= 365) {
                          setDurationDays(value);
                          setCustomDuration(true);
                        }
                      }}
                      placeholder="Enter number of days"
                    />
                    <Button
                      onClick={handleNext}
                      disabled={!customDuration || durationDays < 1 || durationDays > 365}
                    >
                      Use Custom
                    </Button>
                  </div>
                </div>

                <div className="bg-green-50 p-4 rounded-md">
                  <p className="text-sm text-green-900">
                    ✨ Your experiment will run from <strong>{formatDateForDisplay(startDate)}</strong> to{' '}
                    <strong>{formatDateForDisplay(endDate)}</strong>
                  </p>
                </div>

                <div className="bg-blue-50 p-4 rounded-md">
                  <p className="text-sm text-blue-900">
                    💡 Tip: Shorter experiments are easier to complete and learn from
                  </p>
                </div>

                <div className="flex gap-4">
                  <Button variant="outline" onClick={handleBack} className="flex-1">
                    Back
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 4: Review & Confirm */}
        {currentStep === 4 && (
          <div>
            <div className="text-center mb-8">
              <h2 className="text-2xl font-semibold mb-2">Review your experiment</h2>
              <p className="text-gray-600">Everything look good?</p>
            </div>

            <Card>
              <CardContent className="pt-6 space-y-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Type</p>
                      <Badge className={selectedTypeInfo?.color}>
                        {selectedTypeInfo?.icon} {selectedTypeInfo?.name}
                      </Badge>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setCurrentStep(1)}>
                      Edit
                    </Button>
                  </div>

                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="text-sm text-gray-600 mb-1">Title</p>
                      <p className="font-semibold">{title}</p>
                      {description && (
                        <>
                          <p className="text-sm text-gray-600 mt-3 mb-1">Description</p>
                          <p className="text-gray-700">{description}</p>
                        </>
                      )}
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setCurrentStep(2)}>
                      Edit
                    </Button>
                  </div>

                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm text-gray-600 mb-1">Duration</p>
                      <p className="font-semibold">{durationDays} days</p>
                      <p className="text-sm text-gray-600 mt-2">
                        {formatDateForDisplay(startDate)} → {formatDateForDisplay(endDate)}
                      </p>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => setCurrentStep(3)}>
                      Edit
                    </Button>
                  </div>
                </div>

                {error && (
                  <div className="text-sm text-red-600 bg-red-50 p-3 rounded-md">{error}</div>
                )}

                <div className="flex gap-4">
                  <Button variant="outline" onClick={handleBack} className="flex-1">
                    Back
                  </Button>
                  <Button onClick={handleSubmit} disabled={loading} className="flex-1">
                    {loading ? 'Creating...' : 'Start Experiment'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}
