import blankIntentData from './blank-intent.json';
import blankCheckpointData from './blank-checkpoint.json';
import config from './config-step3.json';

const getRawRows = (data : any) => {
  const rows : any[] = [];

  const traverseObject = (obj : any, path : any[] = [], cacheData : any = {}) => {
    let objectArrayQueue : any[] = [];

    if (Array.isArray(obj) && obj.length === 0) {
      cacheData[path.join('')] = null;
    }

    for (const key in obj) {
      const value = obj[key];
      const fullPath = [...path, ((Number.isInteger(Number(key)) || key === '0') ? `[${key}]` : `.${key}`)];
      const cacheKey : string = fullPath.join('');

      if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean' || value === null || value === undefined) {
        cacheData[cacheKey] = value;
      } else if (typeof value === 'object' && value !== null) {
        objectArrayQueue.push({ obj: value, path: fullPath });
      }
    }

    if (objectArrayQueue.length === 0 && Object.keys(cacheData).length > 0) {
      rows.push({
        ...cacheData
      });
    }

    for (const queue of objectArrayQueue) {
      traverseObject(queue.obj, queue.path, { ...cacheData });
    }
  }

  traverseObject(data, ['$'], {});
  return rows;
}

const getMappedRows = (data : any) => {
  let rows = getRawRows(data);
  let mappedRows : any[] = [];

  const mappingRules = config.mappingRules;
  for (const row of rows) {
    let section = ""
    let mappedRow : any = {};
    let formatedRawRowWithNewKey : any = {};
    let originalKeysMapping : any = {};
    let isHidden = false;

    for (const key in row) {
      if (key.includes('intents')) {
        section = 'Intent';
      }
      if (key.includes('question')) {
        section = 'Question';
      }
      if (key.includes('show_on_screen')) {
        isHidden = true;
      }
      // Extract all parts with their indices
      const parts = key.split('.')
        .map(part => {
          const match = part.match(/^([^\[]+)(?:\[(\d+)\])?$/);
          if (match) {
            return {
              name: match[1],
              index: match[2] !== undefined ? parseInt(match[2]) : undefined
            };
          }
          return null;
        })
        .filter(part => part !== null);

      // Create the new key without indices
      const newKey = key.replace(/\[\d+\]/g, '').split('.').slice(-2).join('.');
      formatedRawRowWithNewKey[newKey] = row[key];

      // Store the mapping from new key to original key
      originalKeysMapping[newKey] = key;

      // Add indices as attributes and store their original keys
      parts.forEach(part => {
        if (part && part.index !== undefined) {
          const indexKey = `${part.name.toLowerCase()}Index`;
          formatedRawRowWithNewKey[indexKey] = part.index;
          // Store the original key for this index
          // Find the position up to and including this part and index in the key
          const partPattern = `${part.name}[${part.index}]`;
          const endPos = key.indexOf(partPattern) + partPattern.length;
          originalKeysMapping[indexKey] = key.substring(0, endPos);
        }
      });
    }
    formatedRawRowWithNewKey['section'] = section;

    // Store original keys mapping for the mapped columns
    let mappedRowOriginalKeys : any = {};

    for (const rule of mappingRules) {
      if (formatedRawRowWithNewKey[rule.rawColumn] !== undefined) {
        mappedRow[rule.targetColumn] = formatedRawRowWithNewKey[rule.rawColumn];
        // Store the original key path for this target column
        if (originalKeysMapping[rule.rawColumn]) {
          mappedRowOriginalKeys[rule.targetColumn] = originalKeysMapping[rule.rawColumn];
        }
        else {
          mappedRowOriginalKeys[rule.targetColumn] = ""
        }
      }
    }

    if (isHidden || section === "") {
      mappedRow.hidden = true;
    }

    // Add original keys mapping to the mapped row
    mappedRow.originalKeys = mappedRowOriginalKeys;

    // Add a unique key to each row
    mappedRow.key = `row-${mappedRows.length}`;
    mappedRows.push(mappedRow);
  }
  // console.log('mappedRows',mappedRows);


  mappedRows.forEach(row => {
    row.hiddenKeys = [];
  });

  mappedRows = mappedRows.filter((row: any) => !row.hidden && !(row['col-section'] === "Intent" && row['col-checkpoint-type'] === "narrative"));

  // Compare each row with the previous row to determine hidden fields
  for (let i = 1; i < mappedRows.length; i++) {
    let row = mappedRows[i];
    let previousRow = mappedRows[i-1];

    if (row && previousRow && row.originalKeys && previousRow.originalKeys) {
      for (let key in row) {
        if (row.originalKeys[key] === previousRow.originalKeys[key]) {
          row.hiddenKeys.push(key);
        }
      }
    }
  }

  return mappedRows;
}



import _ from 'lodash';

const updateValueByPath = (obj: any, path: string, value: any): any => {
  console.log('obj',obj);
  // Remove the leading $ if present
  const normalizedPath = path.startsWith('$') ? path.slice(2) : path;
  console.log('normalizedPath',normalizedPath);

  // Create a deep clone of the object to avoid mutating the original
  const updatedObj = _.cloneDeep(obj);
  console.log('updatedObj',updatedObj);

  // Use lodash's set method to update the value at the specified path
    const originalValue = _.get(updatedObj, normalizedPath);
  _.set(updatedObj, normalizedPath, value);

    const checkpointTypeMatch = normalizedPath.match(/^checkpoints\[(\d+)\]\.type$/);
  if (checkpointTypeMatch) {
    const checkpointIndex = parseInt(checkpointTypeMatch[1]);
    console.log(`Updating checkpoint[${checkpointIndex}].type to:`, value);

    // Example: Reset description when type changes
    const checkpointPath = `checkpoints[${checkpointIndex}]`;
    const intentsPath = `checkpoints[${checkpointIndex}].intents`;
    const checkpoint = _.get(updatedObj, checkpointPath);
    if (checkpoint) {
      if (value === 'narrative') {
        _.set(updatedObj, intentsPath, []);
      }
      else if (originalValue === 'narrative') {
        _.set(updatedObj, intentsPath, [blankIntentData]);
      }
    }
  }

  return updatedObj;
};

const insertRowByPath = (obj: any, path: string, isBefore: boolean): { data: any, newRowInfo: { arrayPath: string, insertedIndex: number, newItem: any, uniqueMarker: string } | null } => {
  // Remove the leading $ if present and normalize path
  const normalizedPath = path.startsWith('$') ? path.slice(2) : path;

  // Create a deep clone of the object to avoid mutating the original
  const updatedObj = _.cloneDeep(obj);

  // Get the array path and index
  const matches = normalizedPath.match(/(.*)\[(\d+)\]/);
  if (!matches) {
    console.error('Invalid path format');
    return { data: obj, newRowInfo: null };
  }

  const [, arrayPath, indexStr] = matches;
  const index = parseInt(indexStr);

  // Get the array we need to modify
  const array = _.get(updatedObj, arrayPath);
  if (!Array.isArray(array)) {
    console.error('Path does not point to an array');
    return { data: obj, newRowInfo: null };
  }

  // Clone the item at the specified index
  const itemToClone = array[index];
  if (!itemToClone) {
    console.error('Invalid index');
    return { data: obj, newRowInfo: null };
  }

  let newItem = null;

  if (arrayPath === 'checkpoints') {
    newItem = blankCheckpointData;
  }
  else {
    newItem = _.cloneDeep(itemToClone);
  }

  // Add a unique temporary marker to identify this new item
  const uniqueMarker = `__NEW_ROW_${Date.now()}_${Math.random().toString(36).substr(2, 9)}__`;

  // Set all nested objects to null
  const setNestedObjectsToNull = (obj: any) => {
    if (!obj || typeof obj !== 'object') return;

    Object.keys(obj).forEach(key => {
      const value = obj[key];
      if (value && typeof value === 'object') {
        // If it's an array, keep the array but set its items to null
        if (Array.isArray(value)) {
          // For arrays, set to empty array
          // Keep one item in the array but set it to null recursively
          if (value.length > 0) {
            const firstItem = _.cloneDeep(value[0]);
            setNestedObjectsToNull(firstItem);
            obj[key] = [firstItem];
          } else {
            obj[key] = [];
          }
        }
        else setNestedObjectsToNull(value);
      }
      else {
        obj[key] = '';
      }
    });
  };
  setNestedObjectsToNull(newItem);

    // Add the unique marker to the new item (we'll add it to a field that's likely to be processed)
  // Find the first string field and add our marker to it
  const addMarkerToItem = (obj: any) => {
    for (const key in obj) {
      const value = obj[key];
      if (typeof value === 'string') {
        obj[key] = value + uniqueMarker;
        return true;
      } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
        if (addMarkerToItem(value)) return true;
      }
    }
    return false;
  };

  // Try to add marker, if no string field found, add it as a special property
  if (!addMarkerToItem(newItem)) {
    newItem.__temp_marker = uniqueMarker;
  }

  // Insert the new item after the original
  const insertedIndex = index + (isBefore ? 0 : 1);
  array.splice(insertedIndex, 0, newItem);

  // Return both the updated data and info about the new row
  return {
    data: updatedObj,
    newRowInfo: {
      arrayPath,
      insertedIndex,
      newItem: _.cloneDeep(newItem),
      uniqueMarker
    }
  };
};

const pasteRowsByPath = (obj: any, path: string, copiedRows: any[]) => {
  // Remove the leading $ if present and normalize path
  const normalizedPath = path.startsWith('$') ? path.slice(2) : path;

  // Create a deep clone of the object to avoid mutating the original
  const updatedObj = _.cloneDeep(obj);

  // Get the array path and index
  const matches = normalizedPath.match(/(.*)\[(\d+)\]/);
  if (!matches) {
    console.error('Invalid path format');
    return;
  }

  const [, arrayPath, indexStr] = matches;
  const index = parseInt(indexStr);

  // Get the array we need to modify
  const array = _.get(updatedObj, arrayPath);
  if (!Array.isArray(array)) {
    console.error('Path does not point to an array');
    return;
  }

  // Insert the new item after the original
  let insertedIndex = index + 1;

  for (const item of copiedRows) {
    const normalizeNewItemPath = item.startsWith('$') ? item.slice(2) : item
    const newItem = _.get(obj, normalizeNewItemPath);
    array.splice(insertedIndex, 0, newItem);
    insertedIndex++;
  }

  return updatedObj;
}

const deleteRowByPath = (obj: any, path: string): any => {
  // Remove the leading $ if present and normalize path
  const normalizedPath = path.startsWith('$') ? path.slice(2) : path;

  // Create a deep clone of the object to avoid mutating the original
  const updatedObj = _.cloneDeep(obj);

  // Get the array path and index
  const matches = normalizedPath.match(/(.*)\[(\d+)\]/);
  if (!matches) {
    console.error('Invalid path format');
    return obj;
  }

  const [, arrayPath, indexStr] = matches;
  const index = parseInt(indexStr);

  // Get the array we need to modify
  const array = _.get(updatedObj, arrayPath);
  if (!Array.isArray(array)) {
    console.error('Path does not point to an array');
    return obj;
  }

  const setNestedObjectsToNull = (obj: any) => {
    if (!obj || typeof obj !== 'object') return;

    Object.keys(obj).forEach(key => {
      const value = obj[key];
      if (value && typeof value === 'object') {
        // If it's an array, keep the array but set its items to null
        if (Array.isArray(value)) {
          // For arrays, set to empty array
          // Keep one item in the array but set it to null recursively
          if (value.length > 0) {
            const firstItem = _.cloneDeep(value[0]);
            setNestedObjectsToNull(firstItem);
            obj[key] = [firstItem];
          } else {
            obj[key] = [];
          }
        }
        else setNestedObjectsToNull(value);
      }
      else {
        obj[key] = '';
      }
    });
  };

  if (array.length > 1) {
    // Delete the item at the specified index
    array.splice(index, 1);
  }
  else {
    const blankItem = _.cloneDeep(array[0]);
    setNestedObjectsToNull(blankItem);
    array[0] = blankItem;
  }

  return updatedObj;
}

export {
  deleteRowByPath, getMappedRows,
  getRawRows, insertRowByPath, updateValueByPath, pasteRowsByPath
};

