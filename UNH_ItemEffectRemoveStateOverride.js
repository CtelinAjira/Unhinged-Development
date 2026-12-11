//=============================================================================
// Unhinged Development - [Item Effect: Remove State] Override
// UNH_ItemEffectRemoveStateOverride.js
//=============================================================================

var Imported = Imported || {};

//=============================================================================
 /*:
 * @target MZ
 * @orderAfter UNH_MiscFunc
 * @plugindesc [RPG Maker MZ] [Version 1.00] [Unhinged] [ItemEffectRemoveStateOverride]
 * @author Unhinged Developer
 *
 * @param BeforeCode
 * @text Extra Pre-Exec Code
 * @desc Runs before running action.itemEffectRemoveState()
 * Variables: action, target, effect
 * @type note
 * @default ""
 *
 * @param AfterCode
 * @text Extra Post-Exec Code
 * @desc Runs after running action.itemEffectRemoveStateState()
 * Variables: action, target, effect
 * @type note
 * @default ""
 *
 * @help
 * ============================================================================
 * Overridden Functions
 * ============================================================================
 * 
 * Game_Action.prototype.itemEffectRemoveState()
 * - overridden to be defined by plugin parameters above
 */
//=============================================================================

const UNH_ItemEffectRemoveStateOverride = {};
UNH_ItemEffectRemoveStateOverride.pluginName = 'UNH_ItemEffectRemoveStateOverride';
UNH_ItemEffectRemoveStateOverride.parameters = PluginManager.parameters(UNH_ItemEffectRemoveStateOverride.pluginName);
UNH_ItemEffectRemoveStateOverride.BeforeCode = String(UNH_ItemEffectRemoveStateOverride.parameters['BeforeCode'] || "");
UNH_ItemEffectRemoveStateOverride.BeforeFunc = new Function('action', 'target', 'effect', UNH_ItemEffectRemoveStateOverride.BeforeCode + '\nreturn false;');
UNH_ItemEffectRemoveStateOverride.AfterCode = String(UNH_ItemEffectRemoveStateOverride.parameters['AfterCode'] || "");
UNH_ItemEffectRemoveStateOverride.AfterFunc = new Function('action', 'target', 'effect', UNH_ItemEffectRemoveStateOverride.AfterCode + '\nreturn false;');

UNH_ItemEffectRemoveStateOverride.Action_itemEffectRemoveState = Game_Action.prototype.itemEffectRemoveState;
Game_Action.prototype.itemEffectRemoveState = function(target, effect) {
  let isKill = false;
  if (UNH_ItemEffectRemoveStateOverride.BeforeCode) {
    isKill = UNH_ItemEffectRemoveStateOverride.BeforeFunc(this, target, effect);
  }
  if (!isKill) {
    UNH_ItemEffectRemoveStateOverride.Action_itemEffectRemoveState.call(this, target, effect);
  }
  if (UNH_ItemEffectRemoveStateOverride.AfterCode) {
    UNH_ItemEffectRemoveStateOverride.AfterFunc(this, target, effect);
  }
};