import { useState, useEffect } from 'react';

const HundredDayChallenge = () => {
  const [challenges, setChallenges] = useState({});
  const [currentChallengeId, setCurrentChallengeId] = useState(null);
  const [showNewChallengeForm, setShowNewChallengeForm] = useState(false);
  const [newChallengeName, setNewChallengeName] = useState('');
  const [newChallengeDate, setNewChallengeDate] = useState('');

  // Load data from localStorage on mount
  useEffect(() => {
    try {
      const savedData = localStorage.getItem('hundredDayChallenges');
      console.log('Loading from localStorage:', savedData);
      if (savedData) {
        const parsed = JSON.parse(savedData);
        console.log('Parsed data:', parsed);
        if (parsed.challenges && Object.keys(parsed.challenges).length > 0) {
          setChallenges(parsed.challenges);
          setCurrentChallengeId(parsed.currentChallengeId || Object.keys(parsed.challenges)[0]);
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  }, []);

  // Save data to localStorage whenever it changes
  useEffect(() => {
    // Only save if there are challenges
    if (Object.keys(challenges).length > 0) {
      try {
        const dataToSave = {
          challenges,
          currentChallengeId
        };
        console.log('Saving to localStorage:', dataToSave);
        localStorage.setItem('hundredDayChallenges', JSON.stringify(dataToSave));
        console.log('Data saved successfully');
      } catch (error) {
        console.error('Error saving data:', error);
      }
    }
  }, [challenges, currentChallengeId]);

  const currentChallenge = currentChallengeId ? challenges[currentChallengeId] : null;

  const createNewChallenge = () => {
    if (!newChallengeName.trim()) {
      alert('Please enter a challenge name');
      return;
    }

    const id = Date.now().toString();
    const newChallenge = {
      id,
      name: newChallengeName.trim(),
      startDate: newChallengeDate || new Date().toISOString().split('T')[0],
      completedDays: [],
      createdAt: new Date().toISOString()
    };

    setChallenges(prev => ({
      ...prev,
      [id]: newChallenge
    }));
    setCurrentChallengeId(id);
    setNewChallengeName('');
    setNewChallengeDate('');
    setShowNewChallengeForm(false);
  };

  const deleteChallenge = (id) => {
    if (window.confirm('Are you sure you want to delete this challenge?')) {
      const newChallenges = { ...challenges };
      delete newChallenges[id];
      setChallenges(newChallenges);
      
      if (currentChallengeId === id) {
        const remainingIds = Object.keys(newChallenges);
        setCurrentChallengeId(remainingIds.length > 0 ? remainingIds[0] : null);
      }
    }
  };

  const toggleDay = (day) => {
    if (!currentChallengeId) return;

    setChallenges(prev => {
      const challenge = prev[currentChallengeId];
      const completedDays = [...challenge.completedDays];
      const index = completedDays.indexOf(day);
      
      if (index > -1) {
        completedDays.splice(index, 1);
      } else {
        completedDays.push(day);
      }

      return {
        ...prev,
        [currentChallengeId]: {
          ...challenge,
          completedDays: completedDays.sort((a, b) => a - b)
        }
      };
    });
  };

  const resetCurrentChallenge = () => {
    if (!currentChallengeId) return;
    
    if (window.confirm('Are you sure you want to reset all progress? This cannot be undone.')) {
      setChallenges(prev => ({
        ...prev,
        [currentChallengeId]: {
          ...prev[currentChallengeId],
          completedDays: []
        }
      }));
    }
  };

  const completedDaysSet = new Set(currentChallenge?.completedDays || []);
  const progressPercentage = (completedDaysSet.size / 100) * 100;

  // Show welcome screen if no challenges
  if (Object.keys(challenges).length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-3xl shadow-xl p-8 max-w-md w-full">
          <h1 className="text-4xl font-serif text-center text-gray-800 mb-4">
            100 Day Challenge
          </h1>
          <p className="text-center text-gray-600 mb-8">
            Start your journey by creating your first challenge!
          </p>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Challenge Name
              </label>
              <input
                type="text"
                value={newChallengeName}
                onChange={(e) => setNewChallengeName(e.target.value)}
                placeholder="e.g., Daily Exercise, Learn Coding..."
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Start Date
              </label>
              <input
                type="date"
                value={newChallengeDate}
                onChange={(e) => setNewChallengeDate(e.target.value)}
                className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={createNewChallenge}
              className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              Create Challenge
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header with Challenge Selector */}
        <div className="bg-white rounded-3xl shadow-xl p-8 mb-8">
          <h1 className="text-5xl md:text-6xl font-serif text-center text-gray-800 mb-8">
            100 Day Challenge
          </h1>

          {/* Challenge Selector */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Challenge
            </label>
            <div className="grid gap-3">
              {Object.values(challenges).map((challenge) => (
                <div
                  key={challenge.id}
                  className={`flex items-center justify-between p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    currentChallengeId === challenge.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-300 hover:border-blue-300'
                  }`}
                >
                  <div
                    className="flex-1"
                    onClick={() => setCurrentChallengeId(challenge.id)}
                  >
                    <div className="font-semibold text-gray-800">{challenge.name}</div>
                    <div className="text-sm text-gray-600">
                      Started: {new Date(challenge.startDate).toLocaleDateString()} • 
                      {challenge.completedDays.length}/100 days
                    </div>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteChallenge(challenge.id);
                    }}
                    className="ml-4 px-3 py-1 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg text-sm font-medium transition-colors"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>

            {/* New Challenge Button */}
            {!showNewChallengeForm && (
              <button
                onClick={() => setShowNewChallengeForm(true)}
                className="w-full mt-3 px-4 py-3 border-2 border-dashed border-gray-300 hover:border-blue-400 text-gray-600 hover:text-blue-600 rounded-lg font-medium transition-all"
              >
                + New Challenge
              </button>
            )}

            {/* New Challenge Form */}
            {showNewChallengeForm && (
              <div className="mt-4 p-4 border-2 border-blue-300 rounded-lg bg-blue-50">
                <div className="space-y-3">
                  <input
                    type="text"
                    value={newChallengeName}
                    onChange={(e) => setNewChallengeName(e.target.value)}
                    placeholder="Challenge name..."
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <input
                    type="date"
                    value={newChallengeDate}
                    onChange={(e) => setNewChallengeDate(e.target.value)}
                    className="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={createNewChallenge}
                      className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                    >
                      Create
                    </button>
                    <button
                      onClick={() => {
                        setShowNewChallengeForm(false);
                        setNewChallengeName('');
                        setNewChallengeDate('');
                      }}
                      className="flex-1 px-4 py-2 bg-gray-300 hover:bg-gray-400 text-gray-700 rounded-lg font-medium transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Progress Bar */}
          {currentChallenge && (
            <>
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-700">Progress</span>
                  <span className="text-sm font-bold text-blue-600">
                    {completedDaysSet.size} / 100 days ({Math.round(progressPercentage)}%)
                  </span>
                </div>
                <div className="w-full h-4 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-600 transition-all duration-500"
                    style={{ width: `${progressPercentage}%` }}
                  />
                </div>
              </div>

              {/* Reset Button */}
              <div className="flex justify-center">
                <button
                  onClick={resetCurrentChallenge}
                  className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                >
                  Reset Progress
                </button>
              </div>
            </>
          )}
        </div>

        {/* Days Grid */}
        {currentChallenge && (
          <div className="bg-white rounded-3xl shadow-xl p-8">
            <div className="grid grid-cols-10 gap-3">
              {Array.from({ length: 100 }, (_, i) => i + 1).map((day) => {
                const isCompleted = completedDaysSet.has(day);
                return (
                  <button
                    key={day}
                    onClick={() => toggleDay(day)}
                    className={`
                      aspect-square rounded-full border-2 font-medium text-sm
                      transition-all duration-200 transform hover:scale-110
                      ${isCompleted
                        ? 'bg-gradient-to-br from-blue-500 to-purple-600 border-blue-600 text-white shadow-lg'
                        : 'bg-white border-gray-300 text-gray-700 hover:border-blue-400 hover:bg-blue-50'
                      }
                    `}
                  >
                    {day}
                  </button>
                );
              })}
            </div>

            {/* Stats */}
            <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{completedDaysSet.size}</div>
                <div className="text-xs text-gray-600 mt-1">Completed</div>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">{100 - completedDaysSet.size}</div>
                <div className="text-xs text-gray-600 mt-1">Remaining</div>
              </div>
              <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{Math.round(progressPercentage)}%</div>
                <div className="text-xs text-gray-600 mt-1">Progress</div>
              </div>
              <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-xl p-4 text-center">
                <div className="text-2xl font-bold text-orange-600">
                  {completedDaysSet.size > 0 ? Math.max(...Array.from(completedDaysSet)) : 0}
                </div>
                <div className="text-xs text-gray-600 mt-1">Highest Day</div>
              </div>
            </div>

            {/* Congratulations Message */}
            {completedDaysSet.size === 100 && (
              <div className="mt-8 bg-gradient-to-r from-yellow-400 to-orange-400 rounded-2xl p-6 text-center">
                <div className="text-4xl mb-2">🎉</div>
                <h3 className="text-2xl font-bold text-white mb-2">Congratulations!</h3>
                <p className="text-white">You've completed the 100 Day Challenge!</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default HundredDayChallenge;