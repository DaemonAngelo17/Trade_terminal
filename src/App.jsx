import { useState, useEffect } from 'react';
import './App.css';

const DEFAULT_ITEMS = [
  'water', 'medicine', 'rations', 'scrap', 
  'fuel', 'microchips', 'biomass', 'ammunition', 
  'oxygen', 'coolant'
];

function App() {
  const [items, setItems] = useState(DEFAULT_ITEMS);
  const [playerInventory, setPlayerInventory] = useState(() => {
    const inv = {};
    DEFAULT_ITEMS.forEach(i => inv[i] = 0);
    inv['water'] = 50; inv['scrap'] = 5; inv['rations'] = 10;
    return inv;
  });
  
  const [traderName, setTraderName] = useState('ZK-99');
  const [aiInventory, setAiInventory] = useState({});
  const [aiValueMap, setAiValueMap] = useState({});
  const [chatLog, setChatLog] = useState([]);
  
  const [offerValue, setOfferValue] = useState(0);
  const [offerItem, setOfferItem] = useState('water');
  const [requestValue, setRequestValue] = useState(0);
  const [requestItem, setRequestItem] = useState('medicine');

  const [isEditingInventory, setIsEditingInventory] = useState(false);
  const [newItemName, setNewItemName] = useState('');

  // Generate a new Trader
  const generateTrader = () => {
    const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const newId = letters[Math.floor(Math.random() * 26)] + letters[Math.floor(Math.random() * 26)] + '-' + Math.floor(Math.random() * 100);
    setTraderName(newId);

    // Procedurally add a custom exotic item specific to some traders
    const exoticPool = ['plasma core', 'void crystal', 'old earth relic', 'quantum battery', 'neural interface', 'star map fragment', 'ancient seed'];
    const hasExotic = Math.random() > 0.3; // 70% chance to have an exotic item
    
    let currentItems = [...items];
    if (hasExotic) {
      const rareItem = exoticPool[Math.floor(Math.random() * exoticPool.length)];
      if (!currentItems.includes(rareItem)) {
        currentItems.push(rareItem);
        // We only set currentItems locally for the loop, we will bulk-update standard `items` later
      }
    }

    const newInv = {};
    const newValues = {};
    currentItems.forEach(item => {
      // Random stock for AI. If it's from exoticPool, rarer stock.
      if (exoticPool.includes(item)) {
        newInv[item] = Math.random() > 0.5 ? Math.floor(Math.random() * 3) + 1 : 0;
        newValues[item] = parseFloat((Math.random() * 8.0 + 2.0).toFixed(1)); // Exotics are highly valued
      } else {
        newInv[item] = Math.random() > 0.4 ? Math.floor(Math.random() * 50) : 0;
        newValues[item] = parseFloat((Math.random() * 3.5 + 0.5).toFixed(1));
      }
    });
    
    // Always anchor rations to 1.0 if it exists
    if (newValues['rations']) newValues['rations'] = 1.0;

    setItems(currentItems);
    setAiInventory(newInv);
    setAiValueMap(newValues);
    setChatLog(prev => [...prev, { sender: 'system', text: `NEW CONNECTION ESTABLISHED. TRADER NODE [${newId}] RESPONSIVE. SCAN SHOWS POTENTIAL ANOMALOUS CARGO.` }]);
  };

  // Run once on mount to setup the first trader
  useEffect(() => {
    generateTrader();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only run once on mount

  const handleTrade = () => {
    if (offerValue <= 0 || requestValue <= 0) return;
    
    // Check if player has enough to offer
    if ((playerInventory[offerItem] || 0) < offerValue) {
      setChatLog(prev => [...prev, { sender: 'system', text: `ERROR: INSUFFICIENT [${offerItem.toUpperCase()}].` }]);
      return;
    }

    setChatLog(prev => [...prev, { sender: 'user', text: `PROPOSAL: I offer ${offerValue} ${offerItem.toUpperCase()} for ${requestValue} ${requestItem.toUpperCase()}.` }]);

    setTimeout(() => {
      if ((aiInventory[requestItem] || 0) < requestValue) {
        setChatLog(prev => [...prev, { sender: 'ai', text: `REJECTED. I do not have enough [${requestItem.toUpperCase()}] to fulfill this request.` }]);
        return;
      }

      const offerVal = offerValue * (aiValueMap[offerItem] || 1);
      const requestVal = requestValue * (aiValueMap[requestItem] || 1);
      const ratio = offerVal / requestVal;

      if (ratio >= 0.85) {
        let msg = `ACCEPTED. This is an equitable exchange.`;
        if (ratio >= 1.5) msg = `ACCEPTED IMMEDIATELY. A highly favorable proposition.`;
        
        setChatLog(prev => [...prev, { sender: 'ai', text: msg }]);
        
        setPlayerInventory(prev => ({
          ...prev,
          [offerItem]: (prev[offerItem] || 0) - offerValue,
          [requestItem]: (prev[requestItem] || 0) + requestValue
        }));

        setAiInventory(prev => ({
          ...prev,
          [offerItem]: (prev[offerItem] || 0) + offerValue,
          [requestItem]: (prev[requestItem] || 0) - requestValue
        }));
      } else {
        let feedback = '';
        if (ratio >= 0.6) {
          feedback = `Close, but insufficient. Your offer of [${offerItem.toUpperCase()}] needs slight adjustment against my [${requestItem.toUpperCase()}].`;
        } else if (ratio >= 0.3) {
          feedback = `The value disparity is notable. I value my [${requestItem.toUpperCase()}] significantly more than your current offer.`;
        } else {
          feedback = `UNACCEPTABLE. Are you insulting my intelligence? ${offerValue} [${offerItem.toUpperCase()}] is barely worth a fraction of ${requestValue} [${requestItem.toUpperCase()}].`;
        }
        setChatLog(prev => [...prev, { sender: 'ai', text: `REJECTED. ${feedback}` }]);
      }
    }, 1000);
  };

  const handleInventoryChange = (item, amt) => {
    setPlayerInventory(prev => ({...prev, [item]: Math.max(0, parseInt(amt) || 0)}));
  };

  const addNewItem = () => {
    if (!newItemName || items.includes(newItemName.toLowerCase())) return;
    const name = newItemName.toLowerCase();
    setItems(prev => [...prev, name]);
    setPlayerInventory(prev => ({...prev, [name]: 0}));
    setAiInventory(prev => ({...prev, [name]: Math.random() > 0.4 ? Math.floor(Math.random() * 50) : 0}));
    setAiValueMap(prev => ({...prev, [name]: parseFloat((Math.random() * 3.5 + 0.5).toFixed(1))}));
    setNewItemName('');
  };

  return (
    <div className="terminal-container">
      <div className="terminal-header">
        <h1>RE:EARTH // SETTLEMENT TRADE TERMINAL _</h1>
      </div>
      
      <div className="terminal-body">
        <div className="panel inventory-panel">
          <h2>
            [ YOUR INVENTORY ]
            <button className="small-btn hover-glow" onClick={() => setIsEditingInventory(!isEditingInventory)}>
              {isEditingInventory ? 'SAVE' : 'EDIT'}
            </button>
          </h2>
          
          <ul className="inventory-list scrollable-list">
            {items.map(item => (
              <li key={item}>
                <span className="item-name">{item.toUpperCase()}:</span>
                {isEditingInventory ? (
                  <input type="number" min="0" value={playerInventory[item] || 0} onChange={(e) => handleInventoryChange(item, e.target.value)} className="inline-input" />
                ) : (
                  <span className="item-qty"> {playerInventory[item] || 0}</span>
                )}
              </li>
            ))}
          </ul>
          
          {isEditingInventory && (
            <div className="add-item-form">
               <input type="text" placeholder="NEW ITEM" value={newItemName} onChange={(e) => setNewItemName(e.target.value)} />
               <button onClick={addNewItem} className="hover-glow">ADD</button>
            </div>
          )}
        </div>

        <div className="panel trade-panel">
          <h2>[ COMMS & TRADE ]</h2>
          <div className="chat-log">
            {chatLog.map((log, i) => (
              <div key={i} className={`chat-message ${log.sender}`}>
                <span className="sender">[{log.sender.toUpperCase()}]:</span> {log.text}
              </div>
            ))}
          </div>
          <div className="trade-controls">
            <div className="trade-row">
              <label>OFFER:</label>
              <input type="number" min="0" value={offerValue} onChange={(e) => setOfferValue(parseInt(e.target.value) || 0)} />
              <select value={offerItem} onChange={(e) => setOfferItem(e.target.value)}>
                {items.map(i => <option key={i} value={i}>{i.toUpperCase()}</option>)}
              </select>
            </div>
            <div className="trade-row">
              <label>FOR:</label>
              <input type="number" min="0" value={requestValue} onChange={(e) => setRequestValue(parseInt(e.target.value) || 0)} />
              <select value={requestItem} onChange={(e) => setRequestItem(e.target.value)}>
                {items.map(i => <option key={i} value={i}>{i.toUpperCase()}</option>)}
              </select>
            </div>
            <button className="action-btn hover-glow" onClick={handleTrade}>TRANSMIT PROPOSAL</button>
          </div>
        </div>

        <div className="panel ai-inventory-panel">
          <h2>[ EXTERNAL READINGS ]</h2>
          <div className="scan-data">
            <p>TARGET: {traderName} [TRADER BOT]</p>
            <p>EST. INVENTORY STOCK:</p>
            <ul className="inventory-list scrollable-list scan-list">
              {items.map(item => {
                const stock = aiInventory[item] || 0;
                let desc = '[EMPTY]';
                if (stock > 20) desc = '[ABUNDANT]';
                else if (stock > 5) desc = '[MODERATE]';
                else if (stock > 0) desc = '[SCARCE]';
                
                return (
                  <li key={item}>{item.toUpperCase()}: {desc}</li>
                );
              })}
            </ul>
            <button className="action-btn new-trader-btn hover-glow" onClick={generateTrader} style={{marginTop: '15px'}}>SCAN FOR NEW TRADER</button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
