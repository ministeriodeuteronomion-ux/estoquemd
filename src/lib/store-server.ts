/**
 * @fileOverview Server-side data access functions for the Zustand store.
 *
 * This file provides a mechanism to interact with the Zustand store data from a server context
 * (like Genkit flows or API routes). It achieves this by reading/writing to a JSON file
 * that acts as a persistent database for the prototype. In a real application, this would
 * be replaced with a proper database client (e.g., Prisma, Drizzle, Firebase Admin SDK).
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import type { StoreState, StockItem } from './store';

// Path to the JSON file that acts as our database.
const DB_PATH = path.join(process.cwd(), '.firebase', 'hosting', 'db.json');

// Represents the structure of our JSON database file.
type DbState = Omit<StoreState, keyof StoreActions>;
type StoreActions = {
  addStockItem: any;
  updateStockItem: any;
  deleteStockItem: any;
  addMovement: any;
  addCategory: any;
  removeCategory: any;
  addLocation: any;
  removeLocation: any;
  addUnit: any;
  removeUnit: any;
  addUser: any;
  updateUser: any;
  updateUserProfile: any;
  updateUserPreferences: any;
  deleteUser: any;
  approveUser: any;
  rejectUser: any;
  undoUserStatusChange: any;
  updateSystemSettings: any;
};


/**
 * Reads the current state from the JSON database file.
 * If the file doesn't exist, it returns undefined.
 */
async function readState(): Promise<DbState | undefined> {
  try {
    const fileContent = await fs.readFile(DB_PATH, 'utf-8');
    const fullJson = JSON.parse(fileContent);
    // The state is nested under a `state` property by the persist middleware
    return fullJson.state as DbState;
  } catch (error: any) {
    if (error.code === 'ENOENT') {
      console.warn(`[store-server] db.json not found at ${DB_PATH}. AI tools will not have data.`);
      return undefined;
    }
    console.error('[store-server] Failed to read or parse db.json:', error);
    throw error;
  }
}

/**
 * Writes the given state to the JSON database file, wrapping it in the expected structure.
 */
async function writeState(state: DbState): Promise<void> {
  try {
    // Wrap the state in the {state: ..., version: ...} structure
    const dataToWrite = {
        state: state,
        version: 0 // Version is not used in this prototype, but good to have
    };
    // Create directory if it doesn't exist
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(dataToWrite, null, 2), 'utf-8');
  } catch (error) {
    console.error('[store-server] Failed to write to db.json:', error);
    throw error;
  }
}


// A simple in-memory cache to avoid reading the file on every function call within a single request.
let memoryState: DbState | null = null;

/**
 * Ensures the in-memory state is loaded from the file.
 * This is our "database connection" initializer.
 */
async function ensureStateLoaded() {
  // Always re-read from the file to get the latest state.
  memoryState = await readState() ?? null;
}

// --- Tool-specific Functions ---

export async function getStockItems(): Promise<StockItem[]> {
  await ensureStateLoaded();
  if (!memoryState) return [];
  return memoryState.stockItems;
}

export async function findStockItems(query: string): Promise<StockItem[]> {
    await ensureStateLoaded();
    if (!memoryState) return [];

    const lowerCaseQuery = query.toLowerCase();
    
    return memoryState.stockItems.filter(item => 
        item.name.toLowerCase().includes(lowerCaseQuery) ||
        item.category.toLowerCase().includes(lowerCaseQuery)
    );
}

export async function addStockMovement(
  itemName: string,
  type: 'entry' | 'exit',
  quantity: number
): Promise<{ success: boolean; message: string; updatedQuantity?: number }> {
    await ensureStateLoaded();
    if (!memoryState) {
        return { success: false, message: 'O banco de dados não está disponível.' };
    }

    const itemIndex = memoryState.stockItems.findIndex(
        item => item.name.toLowerCase() === itemName.toLowerCase()
    );

    if (itemIndex === -1) {
        return { success: false, message: `Item "${itemName}" não encontrado.` };
    }

    const item = memoryState.stockItems[itemIndex];

    if (type === 'exit' && item.quantity < quantity) {
        return {
        success: false,
        message: `Estoque insuficiente para "${itemName}". Quantidade atual: ${item.quantity}.`,
        };
    }
    
    const stateBeforeChanges = JSON.parse(JSON.stringify(memoryState));

    // Update quantity
    const updatedQuantity = type === 'entry' ? item.quantity + quantity : item.quantity - quantity;
    memoryState.stockItems[itemIndex].quantity = updatedQuantity;

    // Add to movement log
    const newMovement = {
        id: `mov${new Date().getTime()}`,
        itemId: item.id,
        itemName: item.name,
        type,
        quantity,
        date: new Date().toISOString(),
    };
    memoryState.movements.unshift(newMovement);

    // Save the entire state back to the file
    try {
        await writeState(memoryState);
        return {
            success: true,
            message: `Movimentação de ${type === 'entry' ? 'entrada' : 'saída'} para "${itemName}" registrada com sucesso.`,
            updatedQuantity: updatedQuantity,
        };
    } catch(e) {
        console.error("Failed to write state, reverting memory state.", e)
        memoryState = stateBeforeChanges;
        return { success: false, message: 'Ocorreu um erro ao salvar a movimentação no banco de dados.' };
    }
}

    