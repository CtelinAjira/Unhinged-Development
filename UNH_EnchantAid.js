//=============================================================================
// Unhinged Development - Planeshard's Enchantment Aid
// UNH_EnchantAid.js
//=============================================================================

var Imported = Imported || {};
Imported.UNH_EnchantAid = true;

//=============================================================================
 /*:
 * @target MZ
 * @plugindesc [RPG Maker MZ] [Version 1.00] [Unhinged] [EnchantAid]
 * @author Unhinged Developer
 *
 * @param defAtkChk
 * @text Default Attack Check
 * @desc Damage formulas containing this code are enchantable
 * @type string
 *
 * @help
 * This allows for weapon effects that only decrement on weapon attacks
 * <Enchant Weapon>   - Setup as a weapon enchantment with 1 turn
 * <Enchant Weapon:X> - Setup as a weapon enchantment with X turns (JS Eval)
 *     X must eval to a whole number
 * <Orichalcum>       - Double enchantment durations
 */
//=============================================================================

const UNH_EnchantAid = {};
UNH_EnchantAid.pluginName = 'UNH_EnchantAid';
UNH_EnchantAid.parameters = PluginManager.parameters(UNH_EnchantAid.pluginName);
UNH_EnchantAid.defAtkChk = String(UNH_EnchantAid.parameters['defAtkChk'] || '');

UNH_EnchantAid.hasPlugin = function(name) {
  return $plugins.some(function(plug) {
    if (!plug) return false;
    if (!plug.name) return false;
    if (!plug.status) return false;
    return plug.name === name;
  });
};

var $subject = $subject || null;
var $target = $target || null;
var $action = $action || null;
var $item = $item || null;

UNH_EnchantAid.hasMiscFunc = UNH_EnchantAid.hasPlugin('UNH_MiscFunc');

if (!UNH_EnchantAid.hasMiscFunc) {
  UNH_EnchantAid.tagFuncs = {Action:{}, User:{}, Target:{}, State:{}};
  UNH_EnchantAid.DataManager_isDatabaseLoaded = DataManager.isDatabaseLoaded;
  DataManager.isDatabaseLoaded = function() {
    if (!UNH_EnchantAid.DataManager_isDatabaseLoaded.call(this)) return false;
    if (!UNH_EnchantAid._isLoaded) {
      DataManager.unhInitGroupTags($dataActors);
      DataManager.unhInitGroupTags($dataClasses);
      DataManager.unhInitGroupTags($dataSkills);
      DataManager.unhInitGroupTags($dataItems);
      DataManager.unhInitGroupTags($dataWeapons);
      DataManager.unhInitGroupTags($dataArmors);
      DataManager.unhInitGroupTags($dataEnemies);
      DataManager.unhInitGroupTags($dataStates);
      UNH_EnchantAid._isLoaded = true;
    }
    return true;
  };
  DataManager.unhInitGroupTags = function(group) {
    let groupKey = '';
    switch (group) {
      case $dataActors:
        groupKey = 'Actor';
        break;
      case $dataClasses:
        groupKey = 'Class';
        break;
      case $dataSkills:
        groupKey = 'Skill';
        break;
      case $dataItems:
        groupKey = 'Item';
        break;
      case $dataWeapons:
        groupKey = 'Weapon';
        break;
      case $dataArmors:
        groupKey = 'Armor';
        break;
      case $dataEnemies:
        groupKey = 'Enemy';
        break;
      case $dataStates:
        groupKey = 'State';
        break;
    }
    let notedata, obj, line, noteStr, noteArr, noteLen, notePre, noteRet, code;
    for (let n = 1; n < group.length; n++) {
      obj = group[n];
      obj.groupKey = groupKey;
      if (!UNH_EnchantAid.tagFuncs.Action[groupKey]) UNH_EnchantAid.tagFuncs.Action[groupKey] = {};
      if (!UNH_EnchantAid.tagFuncs.User[groupKey]) UNH_EnchantAid.tagFuncs.User[groupKey] = {};
      if (!UNH_EnchantAid.tagFuncs.Target[groupKey]) UNH_EnchantAid.tagFuncs.Target[groupKey] = {};
      if (!UNH_EnchantAid.tagFuncs.State[groupKey]) UNH_EnchantAid.tagFuncs.State[groupKey] = {};
      UNH_EnchantAid.metadataToFunc(obj);
    }
  };
  UNH_EnchantAid.metadataToFunc = function(data) {
    if (!data) return;
    if (!data.meta) DataManager.extractMetadata(data);
    const meta = data.meta;
    const actCode = 'const item = action.item();\nconst user = action.subject();\nreturn (%1);';
    const stateCode = 'return (%1);';
    if (!UNH_EnchantAid.tagFuncs.Action[data.groupKey][data.id]) UNH_EnchantAid.tagFuncs.Action[data.groupKey][data.id] = {};
    if (!UNH_EnchantAid.tagFuncs.User[data.groupKey][data.id]) UNH_EnchantAid.tagFuncs.User[data.groupKey][data.id] = {};
    if (!UNH_EnchantAid.tagFuncs.Target[data.groupKey][data.id]) UNH_EnchantAid.tagFuncs.Target[data.groupKey][data.id] = {};
    if (!UNH_EnchantAid.tagFuncs.State[data.groupKey][data.id]) UNH_EnchantAid.tagFuncs.State[data.groupKey][data.id] = {};
    for (const [key, value] of Object.entries(meta)) {
      if (value === undefined) {
        if (!UNH_EnchantAid.tagFuncs.Action[data.groupKey][data.id][key]) UNH_EnchantAid.tagFuncs.Action[data.groupKey][data.id][key] = new Function('action', 'target', actCode.format('false'));
        if (!UNH_EnchantAid.tagFuncs.User[data.groupKey][data.id][key]) UNH_EnchantAid.tagFuncs.User[data.groupKey][data.id][key] = new Function('action', 'target', actCode.format('false'));
        if (!UNH_EnchantAid.tagFuncs.Target[data.groupKey][data.id][key]) UNH_EnchantAid.tagFuncs.Target[data.groupKey][data.id][key] = new Function('action', 'target', actCode.format('false'));
        if (!UNH_EnchantAid.tagFuncs.State[data.groupKey][data.id][key]) UNH_EnchantAid.tagFuncs.State[data.groupKey][data.id][key] = new Function('user', stateCode.format('false'));
      } else if (value === true) {
        if (!UNH_EnchantAid.tagFuncs.Action[data.groupKey][data.id][key]) UNH_EnchantAid.tagFuncs.Action[data.groupKey][data.id][key] = new Function('action', 'target', actCode.format('true'));
        if (!UNH_EnchantAid.tagFuncs.User[data.groupKey][data.id][key]) UNH_EnchantAid.tagFuncs.User[data.groupKey][data.id][key] = new Function('action', 'target', actCode.format('true'));
        if (!UNH_EnchantAid.tagFuncs.Target[data.groupKey][data.id][key]) UNH_EnchantAid.tagFuncs.Target[data.groupKey][data.id][key] = new Function('action', 'target', actCode.format('true'));
        if (!UNH_EnchantAid.tagFuncs.State[data.groupKey][data.id][key]) UNH_EnchantAid.tagFuncs.State[data.groupKey][data.id][key] = new Function('user', stateCode.format('true'));
      } else {
        if (!UNH_EnchantAid.tagFuncs.Action[data.groupKey][data.id][key]) UNH_EnchantAid.tagFuncs.Action[data.groupKey][data.id][key] = new Function('action', 'target', actCode.format(value));
        if (!UNH_EnchantAid.tagFuncs.User[data.groupKey][data.id][key]) UNH_EnchantAid.tagFuncs.User[data.groupKey][data.id][key] = new Function('action', 'target', actCode.format(value));
        if (!UNH_EnchantAid.tagFuncs.Target[data.groupKey][data.id][key]) UNH_EnchantAid.tagFuncs.Target[data.groupKey][data.id][key] = new Function('action', 'target', actCode.format(value));
        if (!UNH_EnchantAid.tagFuncs.State[data.groupKey][data.id][key]) UNH_EnchantAid.tagFuncs.State[data.groupKey][data.id][key] = new Function('user', stateCode.format(value));
      }
    }
  };
  UNH_EnchantAid.isSkillTagged = function(action, target, note) {
    const item = action.item();
    const user = action.subject();
    if (!item) return false;
    if (!!UNH_EnchantAid.tagFuncs.Action[item.groupKey][item.id][note]) return !!UNH_EnchantAid.tagFuncs.Action[item.groupKey][item.id][note](action, target);
    if (!item.meta) return false;
    if (!item.meta[note]) return false;
    if (item.meta[note] === true) return true;
    return !!eval(item.meta[note]);
  };
  UNH_EnchantAid.isUserTagged = function(action, target, note) {
    const item = action.item();
    const user = action.subject();
    return user.traitObjects().some(function(obj) {
      if (!obj) return false;
      if (!!UNH_EnchantAid.tagFuncs.User[obj.groupKey][obj.id][note]) return !!UNH_EnchantAid.tagFuncs.User[obj.groupKey][obj.id][note](action, target);
      if (!obj.meta) return false;
      if (!obj.meta[note]) return false;
      if (obj.meta[note] === true) return true;
      return !!eval(obj.meta[note]);
    });
  };
  UNH_EnchantAid.isTargetTagged = function(action, target, note) {
    const item = action.item();
    const user = action.subject();
    return target.traitObjects().some(function(obj) {
      if (!obj) return false;
      if (!!UNH_EnchantAid.tagFuncs.Target[obj.groupKey][obj.id][note]) return !!UNH_EnchantAid.tagFuncs.Target[obj.groupKey][obj.id][note](action, target);
      if (!obj.meta) return false;
      if (!obj.meta[note]) return false;
      if (obj.meta[note] === true) return true;
      return !!eval(obj.meta[note]);
    });
  };
  UNH_EnchantAid.isStateTagged = function(user, note) {
    return user.traitObjects().some(function(obj) {
      if (!obj) return false;
      if (!!UNH_EnchantAid.tagFuncs.State[obj.groupKey][obj.id][note]) return !!UNH_EnchantAid.tagFuncs.State[obj.groupKey][obj.id][note](user);
      if (!obj.meta) return false;
      if (!obj.meta[note]) return false;
      if (obj.meta[note] === true) return true;
      return !!eval(obj.meta[note]);
    });
  };
  UNH_EnchantAid.skillTagCt = function(action, target, note) {
    const item = action.item();
    const user = action.subject();
    if (!item) return 0;
    if (!!UNH_EnchantAid.tagFuncs.Action[item.groupKey][item.id][note]) return Number(UNH_EnchantAid.tagFuncs.Action[item.groupKey][item.id][note](action, target));
    if (!item.meta) return 0;
    if (!item.meta[note]) return 0;
    if (item.meta[note] === true) return 1;
    const num = eval(item.meta[note]);
    if (isNaN(num)) return 0;
    return Number(num);
  };
  UNH_EnchantAid.userTagCt = function(action, target, note) {
    const item = action.item();
    const user = action.subject();
    return user.traitObjects().reduce(function(r, obj) {
      if (!obj) return r;
      if (!!UNH_EnchantAid.tagFuncs.User[obj.groupKey][obj.id][note]) return r + Number(UNH_EnchantAid.tagFuncs.User[obj.groupKey][obj.id][note](action, target));
      if (!obj.meta) return r;
      if (!obj.meta[note]) return r;
      if (obj.meta[note] === true) return r + 1;
      const num = eval(obj.meta[note]);
      if (isNaN(num)) return r;
      return r + Number(num);
    }, 0);
  };
  UNH_EnchantAid.targetTagCt = function(action, target, note) {
    const item = action.item();
    const user = action.subject();
    return target.traitObjects().reduce(function(r, obj) {
      if (!obj) return r;
      if (!!UNH_EnchantAid.tagFuncs.Target[obj.groupKey][obj.id][note]) return r + Number(UNH_EnchantAid.tagFuncs.Target[obj.groupKey][obj.id][note](action, target));
      if (!obj.meta) return r;
      if (!obj.meta[note]) return r;
      if (obj.meta[note] === true) return r + 1;
      const num = eval(obj.meta[note]);
      if (isNaN(num)) return r;
      return r + Number(num);
    }, 0);
  };
  UNH_EnchantAid.stateTagCt = function(user, note) {
    let base = 0;
    return user.traitObjects().reduce(function(r, obj) {
      if (!obj) return r;
      if (!!UNH_EnchantAid.tagFuncs.State[obj.groupKey][obj.id][note]) return r + Number(UNH_EnchantAid.tagFuncs.State[obj.groupKey][obj.id][note](user));
      if (!obj.meta) return r;
      if (!obj.meta[note]) return r;
      if (obj.meta[note] === true) return r + 1;
      const num = eval(obj.meta[note]);
      if (isNaN(num)) return r;
      return r + Number(num);
    }, base);
  };
  UNH_EnchantAid.skillTagMax = function(action, target, note) {
    const item = action.item();
    const user = action.subject();
    if (!item) return 0;
    if (!!UNH_EnchantAid.tagFuncs.Action[item.groupKey][item.id][note]) return Number(UNH_EnchantAid.tagFuncs.Action[item.groupKey][item.id][note](action, target));
    if (!item.meta) return 0;
    if (!item.meta[note]) return 0;
    if (item.meta[note] === true) return 1;
    const num = eval(item.meta[note]);
    if (isNaN(num)) return 0;
    return Number(num);
  };
  UNH_EnchantAid.userTagMax = function(action, target, note) {
    const item = action.item();
    const user = action.subject();
    return user.traitObjects().reduce(function(r, obj) {
      if (!obj) return r;
      if (!!UNH_EnchantAid.tagFuncs.User[obj.groupKey][obj.id][note]) return Math.max(r, Number(UNH_EnchantAid.tagFuncs.User[obj.groupKey][obj.id][note](action, target)));
      if (!obj.meta) return r;
      if (!obj.meta[note]) return r;
      if (obj.meta[note] === true) return r + 1;
      const num = eval(obj.meta[note]);
      if (isNaN(num)) return r;
      return Math.max(r, Number(num));
    }, 0);
  };
  UNH_EnchantAid.targetTagMax = function(action, target, note) {
    const item = action.item();
    const user = action.subject();
    return target.traitObjects().reduce(function(r, obj) {
      if (!obj) return r;
      if (!!UNH_EnchantAid.tagFuncs.User[obj.groupKey][obj.id][note]) return Math.max(r, Number(UNH_EnchantAid.tagFuncs.User[obj.groupKey][obj.id][note](action, target)));
      if (!obj.meta) return r;
      if (!obj.meta[note]) return r;
      if (obj.meta[note] === true) return r + 1;
      const num = eval(obj.meta[note]);
      if (isNaN(num)) return r;
      return Math.max(r, Number(num));
    }, 0);
  };
  UNH_EnchantAid.stateTagMax = function(user, note) {
    let base = 0;
    return user.traitObjects().reduce(function(r, obj) {
      if (!obj) return r;
      if (!!UNH_EnchantAid.tagFuncs.User[obj.groupKey][obj.id][note]) return Math.max(r, Number(UNH_EnchantAid.tagFuncs.User[obj.groupKey][obj.id][note](action, target)));
      if (!obj.meta) return r;
      if (!obj.meta[note]) return r;
      if (obj.meta[note] === true) return r + 1;
      const num = eval(obj.meta[note]);
      if (isNaN(num)) return r;
      return Math.max(r, Number(num));
    }, base);
  };
  UNH_EnchantAid.skillTagRate = function(action, target, note) {
    const item = action.item();
    const user = action.subject();
    if (!item) return 1;
    if (!!UNH_EnchantAid.tagFuncs.Action[item.groupKey][item.id][note]) return Number(UNH_EnchantAid.tagFuncs.Action[item.groupKey][item.id][note](action, target));
    if (!item.meta) return 1;
    if (!item.meta[note]) return 1;
    if (item.meta[note] === true) return 1;
    const num = eval(item.meta[note]);
    if (isNaN(num)) return 1;
    return Number(num);
  };
  UNH_EnchantAid.userTagRate = function(action, target, note) {
    const item = action.item();
    const user = action.subject();
    return user.traitObjects().reduce(function(r, obj) {
      if (!obj) return r;
      if (!!UNH_EnchantAid.tagFuncs.User[obj.groupKey][obj.id][note]) return r * Number(UNH_EnchantAid.tagFuncs.User[obj.groupKey][obj.id][note](action, target));
      if (!obj.meta) return r;
      if (!obj.meta[note]) return r;
      if (obj.meta[note] === true) return r;
      const num = eval(obj.meta[note]);
      if (isNaN(num)) return r;
      return r * Number(num);
    }, 1);
  };
  UNH_EnchantAid.targetTagRate = function(action, target, note) {
    const item = action.item();
    const user = action.subject();
    return target.traitObjects().reduce(function(r, obj) {
      if (!obj) return r;
      if (!!UNH_EnchantAid.tagFuncs.Target[obj.groupKey][obj.id][note]) return r * Number(UNH_EnchantAid.tagFuncs.Target[obj.groupKey][obj.id][note](action, target));
      if (!obj.meta) return r;
      if (!obj.meta[note]) return r;
      if (obj.meta[note] === true) return r;
      const num = eval(obj.meta[note]);
      if (isNaN(num)) return r;
      return r * Number(num);
    }, 1);
  };
  UNH_EnchantAid.stateTagRate = function(user, note) {
    let base = 1;
    return user.traitObjects().reduce(function(r, obj) {
      if (!obj) return r;
      if (!!UNH_EnchantAid.tagFuncs.State[obj.groupKey][obj.id][note]) return r * Number(UNH_EnchantAid.tagFuncs.State[obj.groupKey][obj.id][note](action, target));
      if (!obj.meta) return r;
      if (!obj.meta[note]) return r;
      if (obj.meta[note] === true) return r;
      const num = eval(obj.meta[note]);
      if (isNaN(num)) return r;
      return r * Number(num);
    }, base);
  };
}

Game_Action.prototype.unhIsEnchantable = function(formula) {
  if (!formula) return false;
  const item = this.item();
  if (!item) return false;
  if (item.damage.type === 0) return false;
  return item.damage.formula.includes(formula);
};

Game_BattlerBase.prototype.unhIsOrichalcum = function() {
  const funcObj = ((UNH_EnchantAid.hasMiscFunc) ? (UNH_MiscFunc) : (UNH_EnchantAid));
  return funcObj.isStateTagged(this, 'Orichalcum');
  const user = this;
  const note = 'Orichalcum';
  return this.traitObjects().some(function(obj) {
    if (!obj) return false;
    if (!obj.meta) return false;
    return !!obj.meta[note];
  });
};

Game_BattlerBase.prototype.unhEnchants = function() {
  return this.states().filter(function(state) {
    if (!state) return false;
    return this.unhIsEnchant(state.id);
  });
};

Game_BattlerBase.prototype.unhIsEnchant = function(stateId) {
  if (stateId === undefined) return false;
  if (stateId < 1) return false;
  if (stateId > $dataStates.length) return false;
  const state = $dataStates[stateId];
  const user = this;
  if (!state) return false;
  const funcObj = ((UNH_EnchantAid.hasMiscFunc) ? (UNH_MiscFunc.tagFuncs) : (UNH_EnchantAid.tagFuncs));
  if (!!funcObj.State['State'][stateId]['Enchant Weapon'](user)) return true;
  if (!state.meta) return false;
  return !!state.meta['Enchant Weapon'];
};

Game_BattlerBase.prototype.unhGetEnchantTurns = function(stateId) {
  if (stateId === undefined) return 0;
  if (stateId < 1) return 0;
  if (stateId > $dataStates.length) return 0;
  if (this._enSpellTurns === undefined) {
    this._enSpellTurns = {};
  }
  return this._enSpellTurns[stateId] || 0;
};

Game_BattlerBase.prototype.unhSetEnchantTurns = function(stateId, value) {
  if (stateId === undefined) return;
  if (stateId < 1) return;
  if (stateId > $dataStates.length) return;
  if (this._enSpellTurns === undefined) {
    this._enSpellTurns = {};
  }
  if (value === undefined) {
    this._enSpellTurns[stateId] = 0;
  } else if (typeof value === 'number') {
    this._enSpellTurns[stateId] = 0;
  } else if (!isNaN(value)) {
    this._enSpellTurns[stateId] = 0;
  } else {
    this._enSpellTurns[stateId] = value;
  }
  if (this._enSpellTurns[stateId] <= 0) {
    if (this.isStateAffected(stateId)) {
      this.removeState(stateId);
    }
    this._enSpellTurns[stateId] = undefined;
  }
};

UNH_EnchantAid.Battler_addState = Game_Battler.prototype.addState;
Game_Battler.prototype.addState = function(stateId) {
  const user = this;
  UNH_EnchantAid.Battler_addState.call(this, stateId);
  if (this.unhIsEnchant(stateId)) {
    if (this._enSpellTurns === undefined) {
      this._enSpellTurns = {};
    }
    let turns = this.unhGetEnchantTurns(stateId);
    const funcObj = ((UNH_EnchantAid.hasMiscFunc) ? (UNH_MiscFunc.tagFuncs) : (UNH_EnchantAid.tagFuncs));
	const newTurn = Number(funcObj.State['State'][stateId]['Enchant Weapon'](user));
    if (this.unhIsOrichalcum()) {
      turns += Math.round(newTurn * 2);
    } else {
      turns += Math.round(newTurn);
	}
    this.unhSetEnchantTurns(stateId, turns);
    if (Imported.VisuMZ_1_SkillsStatesCore) {
      this.setStateDisplay(stateId, this.unhGetEnchantTurns(stateId));
    }
  }
};

UNH_EnchantAid.Action_apply = Game_Action.prototype.apply;
Game_Action.prototype.apply = function(target) {
  $action = this;
  $item = this.item();
  $subject = this.subject();
  $target = target;
  UNH_EnchantAid.Action_apply.call(this, target);
  if (target.result().isHit()) {
    this._unhEnchantProc = this.unhIsEnchantable(UNH_EnchantAid.defAtkChk)
  }
};

UNH_EnchantAid.BattleManager_endAction = BattleManager.endAction;
BattleManager.endAction = function() {
  const user = this._subject;
  const action = this._action;
  UNH_EnchantAid.BattleManager_endAction.call(this);
  if (!!action._unhEnchantProc) {
    const enchants = user.unhEnchants();
    let turns;
    for (const state of enchants) {
      turns = user.unhGetEnchantTurns(state.id);
      user.unhSetEnchantTurns(state.id, turns - 1);
    }
  }
};