// The actions the Mint Watcher shares with other agent sites, through its action
// bridge. bridge/agent-manifest.json loads this module in the bridge frame, which
// has no Mint Watcher page. So it reads the curated lanes and the live chain state
// directly, through the same lanes.js the page uses.
//
// Exactly one read is shared: the mint briefing. No writes exist to share. The
// read has the same name as the page's own action (site-actions.js), so the
// network's instructions fit both.
import { mintBriefing } from "../lanes.js";

/**
 * Shares the mint briefing with the Daily Ops front site, whose Ops Chief calls
 * this site's network. The read runs here, in a hidden frame on this site's
 * origin, in the visitor's browser.
 */
class BridgeActions {
  /**
   * The sites allowed to call this action: the Daily Ops front site, as an exact
   * origin. The briefing is public data, so "*" would also be allowed, but it
   * would share it with every site on the web. For local peer testing, add the
   * local front origin here temporarily; see ../README.md.
   */
  static CALLERS = [
    "https://daily-ops-front.vercel.app",
  ];

  /**
   * Register the shared read with the bridge's registry.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(BridgeActions.briefingAction());
  }

  /**
   * Describe the shared read of the mint briefing.
   *
   * :return: The action definition.
   */
  static briefingAction() {
    return {
      name: "get_mint_briefing",
      description: "Read the verified free-mint lanes: name, contract, cap, minted and remaining read live from BNB Chain just now, gate, free path and caveats. A lane marked unknown could not be read; never guess its numbers. Changes nothing. Call it before answering about free mints, and again in each turn that needs it: supplies move.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        properties: {},
        additionalProperties: false,
      },
      execute: BridgeActions.readBriefing,
    };
  }

  /**
   * Return the mint briefing, read live.
   *
   * :return: A promise of the briefing as plain JSON data.
   */
  static readBriefing() {
    return mintBriefing();
  }
}

export const registerActions = BridgeActions.registerActions;
