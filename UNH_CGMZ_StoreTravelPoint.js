//=============================================================================
// Unhinged Development - Casper Gaming Fast Travel: Persistent Storage
// UNH_CGMZ_StoreTravelPoint.js
//=============================================================================

var Imported = Imported || {};
Imported.UNH_CGMZ_StoreTravelPoint = true;

//=============================================================================
 /*:
 * @target MZ
 * @plugindesc [RPG Maker MZ] [Version 1.00] [Unhinged] [CGMZ_StoreTravelPoint]
 * @author Unhinged Developer
 * @base CGMZ_FastTravel
 * @orderAfter CGMZ_FastTravel
 *
 * @help
 * ============================================================================
 * New Variables
 * ============================================================================
 * 
 * $point
 * - the fast travel point
 * 
 * $pointId
 * - the fast travel point's Map ID
 * 
 * $pointX
 * - the fast travel point's Map X
 * 
 * $pointY
 * - the fast travel point's Map Y
 * 
 * $pointDir
 * - the fast travel point's facing (2 = down, 4 = left, 6 = right, 8 = up)
 */
//=============================================================================

const UNH_CGMZ_StoreTravelPoint = {};
UNH_CGMZ_StoreTravelPoint.pluginName = 'UNH_CGMZ_StoreTravelPoint';
UNH_CGMZ_StoreTravelPoint.parameters = PluginManager.parameters(UNH_CGMZ_StoreTravelPoint.pluginName);

var $point = $point || null;
var $pointId = $pointId || 0;
var $pointX = $pointX || -1;
var $pointY = $pointY || -1;
var $pointDir = $pointDir || -1;

UNH_CGMZ_StoreTravelPoint.CGMZ_FastTravelPoint_travel = CGMZ_FastTravelPoint.prototype.travel;
CGMZ_FastTravelPoint.prototype.travel = function() {
  $point = $cgmzTemp.getFastTravelPoint(this._name);
  $pointId = $point._mapId;
  $pointX = $point._x;
  $pointY = $point._y;
  $pointDir = $point._dir;
  UNH_CGMZ_StoreTravelPoint.CGMZ_FastTravelPoint_travel.call(this);
};