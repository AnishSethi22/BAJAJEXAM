// made by ANISH SETHI
import { NextResponse } from "next/server";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
};

export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

export async function GET() {
  return NextResponse.json(
    { message: "API acts active", operation_code: 1 },
    { status: 200, headers: corsHeaders }
  );
}

export async function POST(req) {
  try {
    const body = await req.json();
    const data = body.data;

    if (!Array.isArray(data)) {
      return NextResponse.json(
        { is_success: false, message: "Invalid JSON body, expected 'data' array." },
        { status: 400, headers: corsHeaders }
      );
    }

    const invalid_entries = [];
    const duplicate_edges = [];
    
    const seenEdges = new Set();
    const parentOf = new Map();
    const childrenOf = new Map();
    const allNodes = new Set();

    for (let i = 0; i < data.length; i++) {
        if (typeof data[i] !== "string") {
            invalid_entries.push(String(data[i]));
            continue;
        }

        const d = data[i].trim();
        
        if (!/^[A-Z]->[A-Z]$/.test(d)) {
            invalid_entries.push(d);
            continue;
        }

        const u = d[0];
        const v = d[3];

        if (u === v) {
            invalid_entries.push(d);
            continue;
        }

        if (seenEdges.has(d)) {
            duplicate_edges.push(d);
            continue;
        }

        seenEdges.add(d);

        if (parentOf.has(v)) {
            continue;
        }

        parentOf.set(v, u);
        if (!childrenOf.has(u)) {
            childrenOf.set(u, []);
        }
        childrenOf.get(u).push(v);
        allNodes.add(u);
        allNodes.add(v);
    }

    const visited = new Set();
    let total_trees = 0;
    let total_cycles = 0;
    let max_depth = 0;
    let largest_tree_root = undefined;
    const hierarchies = [];

    const roots = [...allNodes].filter(n => !parentOf.has(n)).sort();

    function buildTree(node) {
        visited.add(node);
        let maxChildDepth = 0;
        const currentObj = {};

        const children = (childrenOf.get(node) || []).sort();
        for (const c of children) {
            const childInfo = buildTree(c);
            currentObj[c] = childInfo.currentObj;
            if (childInfo.depth > maxChildDepth) {
                maxChildDepth = childInfo.depth;
            }
        }
        return {
            currentObj,
            depth: maxChildDepth + 1
        };
    }

    for (const r of roots) {
        total_trees++;
        const { currentObj, depth } = buildTree(r);
        hierarchies.push({
            root: r,
            tree: { [r]: currentObj },
            depth: depth
        });

        if (depth > max_depth) {
            max_depth = depth;
            largest_tree_root = r;
        } else if (depth === max_depth) {
            if (largest_tree_root === undefined || r < largest_tree_root) {
                largest_tree_root = r;
            }
        }
    }

    for (const u of allNodes) {
        if (!visited.has(u)) {
            const cycleNodes = [];
            let curr = u;
            while (!visited.has(curr)) {
                visited.add(curr);
                cycleNodes.push(curr);
                curr = parentOf.get(curr);
            }
            
            const orderedCycle = cycleNodes.reverse();
            orderedCycle.push(orderedCycle[0]);
            
            cycleNodes.sort();
            const smallestRoot = cycleNodes[0];
            total_cycles++;
            
            hierarchies.push({
                root: smallestRoot,
                tree: {},
                has_cycle: true,
                cycle_path: orderedCycle
            });
        }
    }

    if (largest_tree_root === undefined) {
        largest_tree_root = null; 
    }

    const responseJSON = {
        "user_id": "ANISHSETHI_22082005",
        "email_id": "as2961@srmist.edu.in",
        "college_roll_number": "RA2311003010365",
        "hierarchies": hierarchies,
        "invalid_entries": invalid_entries,
        "duplicate_edges": duplicate_edges,
        "summary": {
            "total_trees": total_trees,
            "total_cycles": total_cycles,
            "largest_tree_root": largest_tree_root
        }
    };

    return NextResponse.json(responseJSON, { status: 200, headers: corsHeaders });

  } catch (error) {
    return NextResponse.json(
      { is_success: false, message: "Internal Server Error" },
      { status: 500, headers: corsHeaders }
    );
  }
}
