import { Activity, Expense } from '../../types';
import { Plus, Trash2, MapPin, Clock, Star, DollarSign, Calendar } from 'lucide-react';
import { useState } from 'react';

interface ActivityExpenseTrackerProps {
  activities: Activity[];
  expenses: Expense[];
  onAddActivity: (activity: Omit<Activity, 'id'>) => void;
  onRemoveActivity: (id: string) => void;
  onAddExpense: (expense: Omit<Expense, 'id'>) => void;
  onRemoveExpense: (id: string) => void;
}

export function ActivityExpenseTracker({
  activities,
  expenses,
  onAddActivity,
  onRemoveActivity,
  onAddExpense,
  onRemoveExpense,
}: ActivityExpenseTrackerProps) {
  const [showActivityForm, setShowActivityForm] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);

  const [activityForm, setActivityForm] = useState({
    name: '',
    description: '',
    date: '',
    location: '',
    duration: 0,
    cost: 0,
    rating: 5,
  });

  const [expenseForm, setExpenseForm] = useState({
    category: 'food' as Expense['category'],
    amount: 0,
    currency: 'USD',
    description: '',
    date: '',
  });

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    onAddActivity(activityForm);
    setActivityForm({
      name: '',
      description: '',
      date: '',
      location: '',
      duration: 0,
      cost: 0,
      rating: 5,
    });
    setShowActivityForm(false);
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    onAddExpense(expenseForm);
    setExpenseForm({
      category: 'food',
      amount: 0,
      currency: 'USD',
      description: '',
      date: '',
    });
    setShowExpenseForm(false);
  };

  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  const expensesByCategory = expenses.reduce((acc, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {} as Record<string, number>);

  return (
    <div className="space-y-6">
      {/* Activities Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-semibold flex items-center space-x-2">
            <MapPin className="w-5 h-5 text-blue-500" />
            <span>Activities ({activities.length})</span>
          </h4>
          <button
            type="button"
            onClick={() => setShowActivityForm(!showActivityForm)}
            className="text-sm text-blue-600 hover:text-blue-700 flex items-center space-x-1"
          >
            <Plus className="w-4 h-4" />
            <span>Add Activity</span>
          </button>
        </div>

        {showActivityForm && (
          <form onSubmit={handleAddActivity} className="bg-gray-50 rounded-lg p-4 mb-3 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                placeholder="Activity name"
                value={activityForm.name}
                onChange={(e) => setActivityForm({ ...activityForm, name: e.target.value })}
                required
                className="col-span-2 px-3 py-2 border rounded-md text-sm"
              />
              <input
                type="text"
                placeholder="Description"
                value={activityForm.description}
                onChange={(e) => setActivityForm({ ...activityForm, description: e.target.value })}
                className="col-span-2 px-3 py-2 border rounded-md text-sm"
              />
              <input
                type="date"
                value={activityForm.date}
                onChange={(e) => setActivityForm({ ...activityForm, date: e.target.value })}
                required
                className="px-3 py-2 border rounded-md text-sm"
              />
              <input
                type="text"
                placeholder="Location"
                value={activityForm.location}
                onChange={(e) => setActivityForm({ ...activityForm, location: e.target.value })}
                className="px-3 py-2 border rounded-md text-sm"
              />
              <input
                type="number"
                placeholder="Duration (hours)"
                value={activityForm.duration || ''}
                onChange={(e) => setActivityForm({ ...activityForm, duration: Number(e.target.value) })}
                className="px-3 py-2 border rounded-md text-sm"
              />
              <input
                type="number"
                placeholder="Cost"
                value={activityForm.cost || ''}
                onChange={(e) => setActivityForm({ ...activityForm, cost: Number(e.target.value) })}
                className="px-3 py-2 border rounded-md text-sm"
              />
            </div>
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowActivityForm(false)}
                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Add
              </button>
            </div>
          </form>
        )}

        <div className="space-y-2">
          {activities.map((activity) => (
            <div key={activity.id} className="bg-white border rounded-lg p-3 flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <h5 className="font-medium">{activity.name}</h5>
                  {activity.rating && (
                    <div className="flex items-center space-x-1 text-xs text-yellow-600">
                      <Star className="w-3 h-3 fill-current" />
                      <span>{activity.rating}</span>
                    </div>
                  )}
                </div>
                {activity.description && (
                  <p className="text-sm text-gray-600 mb-2">{activity.description}</p>
                )}
                <div className="flex flex-wrap gap-3 text-xs text-gray-500">
                  {activity.date && (
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3 h-3" />
                      <span>{new Date(activity.date).toLocaleDateString()}</span>
                    </span>
                  )}
                  {activity.location && (
                    <span className="flex items-center space-x-1">
                      <MapPin className="w-3 h-3" />
                      <span>{activity.location}</span>
                    </span>
                  )}
                  {activity.duration && (
                    <span className="flex items-center space-x-1">
                      <Clock className="w-3 h-3" />
                      <span>{activity.duration}h</span>
                    </span>
                  )}
                  {activity.cost && (
                    <span className="flex items-center space-x-1">
                      <DollarSign className="w-3 h-3" />
                      <span>${activity.cost}</span>
                    </span>
                  )}
                </div>
              </div>
              <button
                onClick={() => onRemoveActivity(activity.id)}
                className="text-red-500 hover:text-red-700 p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Expenses Section */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h4 className="font-semibold flex items-center space-x-2">
            <DollarSign className="w-5 h-5 text-green-500" />
            <span>Expenses (${totalExpenses.toFixed(2)})</span>
          </h4>
          <button
            type="button"
            onClick={() => setShowExpenseForm(!showExpenseForm)}
            className="text-sm text-blue-600 hover:text-blue-700 flex items-center space-x-1"
          >
            <Plus className="w-4 h-4" />
            <span>Add Expense</span>
          </button>
        </div>

        {showExpenseForm && (
          <form onSubmit={handleAddExpense} className="bg-gray-50 rounded-lg p-4 mb-3 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <select
                value={expenseForm.category}
                onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value as Expense['category'] })}
                className="px-3 py-2 border rounded-md text-sm"
              >
                <option value="accommodation">Accommodation</option>
                <option value="food">Food</option>
                <option value="transportation">Transportation</option>
                <option value="activities">Activities</option>
                <option value="shopping">Shopping</option>
                <option value="other">Other</option>
              </select>
              <input
                type="number"
                placeholder="Amount"
                value={expenseForm.amount || ''}
                onChange={(e) => setExpenseForm({ ...expenseForm, amount: Number(e.target.value) })}
                required
                className="px-3 py-2 border rounded-md text-sm"
              />
              <input
                type="text"
                placeholder="Currency"
                value={expenseForm.currency}
                onChange={(e) => setExpenseForm({ ...expenseForm, currency: e.target.value })}
                className="px-3 py-2 border rounded-md text-sm"
              />
              <input
                type="date"
                value={expenseForm.date}
                onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                required
                className="px-3 py-2 border rounded-md text-sm"
              />
              <input
                type="text"
                placeholder="Description"
                value={expenseForm.description}
                onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                className="col-span-2 px-3 py-2 border rounded-md text-sm"
              />
            </div>
            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowExpenseForm(false)}
                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Add
              </button>
            </div>
          </form>
        )}

        {/* Expense Breakdown */}
        {Object.keys(expensesByCategory).length > 0 && (
          <div className="bg-blue-50 rounded-lg p-3 mb-3">
            <p className="text-xs font-medium text-gray-700 mb-2">Breakdown by Category:</p>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
              {Object.entries(expensesByCategory).map(([category, amount]) => (
                <div key={category} className="text-xs">
                  <span className="capitalize text-gray-600">{category}:</span>
                  <span className="font-medium ml-1">${amount.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-2">
          {expenses.map((expense) => (
            <div key={expense.id} className="bg-white border rounded-lg p-3 flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-xs bg-gray-100 px-2 py-1 rounded capitalize">
                    {expense.category}
                  </span>
                  <span className="font-semibold">${expense.amount.toFixed(2)}</span>
                  <span className="text-xs text-gray-500">{expense.currency}</span>
                </div>
                {expense.description && (
                  <p className="text-sm text-gray-600 mb-1">{expense.description}</p>
                )}
                <p className="text-xs text-gray-500">
                  {new Date(expense.date).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => onRemoveExpense(expense.id)}
                className="text-red-500 hover:text-red-700 p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
