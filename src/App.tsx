import React, { useState } from 'react';

// Define the data structures using TypeScript interfaces
interface User {
  id: string;
  username: string;
  role: 'user' | 'admin';
}

interface StockItem {
  id: string;
  name: string;
  quantity: number;
  price: number;
}

// Hardcoded user data for simulation
const USERS: User[] = [
  { id: '1', username: 'admin', role: 'admin' },
  { id: '2', username: 'user1', role: 'user' },
];

const initialStock: StockItem[] = [
  { id: 'item-1', name: 'Laptop', quantity: 15, price: 1200 },
  { id: 'item-2', name: 'Keyboard', quantity: 50, price: 75 },
  { id: 'item-3', name: 'Mouse', quantity: 80, price: 25 },
  { id: 'item-4', name: 'Monitor', quantity: 10, price: 300 },
];

// A simple modal to replace the alert() function
const MessageModal: React.FC<{ message: string; onClose: () => void }> = ({ message, onClose }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
    <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-sm transform transition-all duration-300 scale-100">
      <p className="text-center text-lg font-semibold mb-6 text-gray-800">{message}</p>
      <button
        onClick={onClose}
        className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors shadow-md"
      >
        Close
      </button>
    </div>
  </div>
);

// The main application component
const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [stockItems, setStockItems] = useState<StockItem[]>(initialStock);
  const [username, setUsername] = useState<string>('');
  const [view, setView] = useState<'login' | 'dashboard'>('login');
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [currentItem, setCurrentItem] = useState<StockItem | null>(null);
  const [message, setMessage] = useState<string>('');

  // Function to show a message modal
  const showMessage = (msg: string) => {
    setMessage(msg);
  };

  // Simple login function
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const user = USERS.find(u => u.username === username);
    if (user) {
      setCurrentUser(user);
      setView('dashboard');
    } else {
      showMessage('Invalid username. Please use "admin" or "user1".');
    }
  };

  // Simple logout function
  const handleLogout = () => {
    setCurrentUser(null);
    setUsername('');
    setView('login');
  };

  // Admin CRUD operations
  const handleAddOrUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentItem || !currentItem.name || currentItem.quantity === null || currentItem.price === null) {
      showMessage('Please fill out all fields.');
      return;
    }
    if (isEditing) {
      // Update existing item
      setStockItems(stockItems.map(item => item.id === currentItem.id ? currentItem : item));
    } else {
      // Add new item
      const newItem = { ...currentItem, id: `item-${Date.now()}` };
      setStockItems([...stockItems, newItem]);
    }
    setIsEditing(false);
    setCurrentItem(null);
  };

  const handleDelete = (id: string) => {
    setStockItems(stockItems.filter(item => item.id !== id));
  };

  const startEdit = (item: StockItem) => {
    setIsEditing(true);
    setCurrentItem(item);
  };

  const startAdd = () => {
    setIsEditing(false);
    setCurrentItem({ id: '', name: '', quantity: 0, price: 0 });
  };

  // Render different views based on state
  const renderContent = () => {
    if (view === 'login' || !currentUser) {
      return (
        <div className="flex flex-col items-center justify-center p-8 bg-white rounded-2xl shadow-lg w-full max-w-sm">
          <h1 className="text-3xl font-bold mb-6 text-gray-800">Log In</h1>
          <form onSubmit={handleLogin} className="w-full">
            <div className="mb-4">
              <label htmlFor="username" className="block text-gray-700 font-medium mb-2">Username</label>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter username"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 transition-colors shadow-md"
            >
              Log In
            </button>
          </form>
          <p className="mt-4 text-sm text-gray-500">
            Hint: Use 'admin' or 'user1'
          </p>
        </div>
      );
    }

    // Dashboard view
    return (
      <div className="flex flex-col p-4 sm:p-6 bg-white rounded-2xl shadow-lg w-full">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
            Welcome, {currentUser.username}!
          </h1>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white font-bold text-sm py-2 px-4 rounded-xl hover:bg-red-600 transition-colors shadow-md"
          >
            Logout
          </button>
        </div>

        {currentUser.role === 'admin' && (
          <div className="mb-6">
            <h2 className="text-xl font-semibold mb-3">Admin Panel</h2>
            <div className="bg-gray-100 p-4 rounded-2xl shadow-inner">
              <h3 className="text-lg font-medium mb-3">{isEditing ? 'Edit Item' : 'Add New Item'}</h3>
              <form onSubmit={handleAddOrUpdate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  placeholder="Item Name"
                  value={currentItem?.name || ''}
                  onChange={(e) => setCurrentItem({ ...currentItem!, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
                <input
                  type="number"
                  placeholder="Quantity"
                  value={currentItem?.quantity || ''}
                  onChange={(e) => setCurrentItem({ ...currentItem!, quantity: parseInt(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
                <input
                  type="number"
                  placeholder="Price"
                  value={currentItem?.price || ''}
                  onChange={(e) => setCurrentItem({ ...currentItem!, price: parseFloat(e.target.value) || 0 })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
                <button
                  type="submit"
                  className="w-full bg-green-600 text-white font-bold py-2 px-4 rounded-xl hover:bg-green-700 transition-colors shadow-md"
                >
                  {isEditing ? 'Update Item' : 'Add Item'}
                </button>
              </form>
              <div className="mt-4">
                <button
                  onClick={startAdd}
                  className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-xl hover:bg-blue-700 transition-colors shadow-md"
                >
                  Clear Form
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Stock list */}
        <div className="bg-gray-50 p-4 rounded-2xl shadow-inner">
          <h2 className="text-xl font-semibold mb-3">Stock List</h2>
          {stockItems.length === 0 ? (
            <p className="text-gray-500 text-center">No items in stock.</p>
          ) : (
            <ul className="space-y-4">
              {stockItems.map((item) => (
                <li key={item.id} className="bg-white p-4 rounded-2xl shadow-md flex flex-col sm:flex-row justify-between items-start sm:items-center transition-transform hover:scale-105 transform-gpu">
                  <div className="flex items-center gap-4 mb-2 sm:mb-0">
                    {/* Inline SVG for a simple icon */}
                    <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-gray-200 text-gray-600 rounded-full">
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-box">
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                        <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
                        <line x1="12" x2="12" y1="22.01" y2="12.01"/>
                      </svg>
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">{item.name}</h3>
                      <p className="text-gray-600 text-sm">Quantity: {item.quantity}</p>
                      <p className="text-gray-600 text-sm">Price: ${item.price.toFixed(2)}</p>
                    </div>
                  </div>
                  {currentUser.role === 'admin' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => startEdit(item)}
                        className="bg-yellow-500 text-white font-bold py-2 px-4 rounded-xl hover:bg-yellow-600 transition-colors text-sm shadow-md"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="bg-red-500 text-white font-bold py-2 px-4 rounded-xl hover:bg-red-600 transition-colors text-sm shadow-md"
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4 font-sans">
      <div className="w-full max-w-4xl">
        {renderContent()}
      </div>
      {message && <MessageModal message={message} onClose={() => setMessage('')} />}
    </div>
  );
};

export default App;
