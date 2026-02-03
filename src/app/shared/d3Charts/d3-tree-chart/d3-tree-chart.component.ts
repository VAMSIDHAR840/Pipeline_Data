import { Component, ElementRef, Input, OnInit, ViewChild } from '@angular/core';
interface Node {
  name: string;
  id: string;
  data: any;
  selected: boolean;
  children: any[];
  parents: any[];
  width?: number;
  x?: number;
  y?: number;
  inX?: number;
  inY?: number;
  outX?: number;
  outY?: number;
  level?: number;
}

interface Connection {
  from: string;
  color: string;
  to: string;
}
@Component({
  selector: 'app-d3-tree-chart',
  templateUrl: './d3-tree-chart.component.html',
  styleUrls: ['./d3-tree-chart.component.css']
})
export class D3TreeChartComponent implements OnInit {
  @Input('data') nodes: Node[] = [];
  connections: Connection[] = [];
  svgWidth = 300
  svgHeight = 300

  @ViewChild('dendrogram', { static: true }) private chartContainer!: ElementRef;

  constructor() { }

  ngOnInit(): void {
    this.calculateLevels();
    this.setDynamicPositions();
    this.generateConnections();
  }

  generateFlowchartPath(x1: number | undefined, y1: number | undefined, x2: number | undefined, y2: number | undefined): string {
    if (x1 === undefined || y1 === undefined || x2 === undefined || y2 === undefined) {
      return '';
    }
    const controlX1 = x1 + (x2 - x1) / 2;
    const controlY1 = y1;
    const controlX2 = controlX1;
    const controlY2 = y2;
    return `M ${x1},${y1} C ${controlX1},${controlY1} ${controlX2},${controlY2} ${x2},${y2}`;
  }

  iconMap: { [key: string]: { type: 'image' | 'icon', value: string } } = {
    'jobBaseInfo_16717008130934126': { type: 'image', value: 'assets/images/dashboard/spark.svg' },
    'jobBaseInfo_16782812567607773': { type: 'image', value: 'assets/images/dashboard/pyspark.svg' },
    'jobBaseInfo_17077216047007367': { type: 'icon', value: 'code' },  
    'jobBaseInfo_16812925520744926': { type: 'image', value: 'assets/images/dashboard/python.svg' }
  };

  getIconForJobBaseInfoId(id: string): { type: 'image' | 'icon' } {
    return this.iconMap[id] || { type: 'image'};
  }

  calculateLevels(): void {
    const nodeMap = new Map<string, Node>();
    this.nodes.forEach(node => {
      node.level = -1;
      nodeMap.set(node.id, node);
    });
    const setLevel = (node: Node, level: number) => {
      if (node.level === -1 || node.level > level) {
        node.level = level;
        node.children.forEach(child => {
          const childNode = nodeMap.get(child.id);
          if (childNode) {
            setLevel(childNode, level + 1);
          }
        });
      }
    };
    this.nodes.filter(node => node.parents.length === 0).forEach(rootNode => {
      setLevel(rootNode, 0);
    });
  }

  setDynamicPositions(): void {
    let levels = new Map<number, Node[]>();

    this.nodes.forEach(node => {
      if (node.level !== undefined) {
        if (!levels.has(node.level)) {
          levels.set(node.level, []);
        }
        levels.get(node.level)?.push(node);
      }
    });
    const levelWidth = 180;
    const nodeHeight = 100;

    levels = new Map([...levels.entries()].sort((a, b) => a[0] - b[0]));

    levels.forEach((nodesAtLevel, level) => {
      const totalHeight = nodesAtLevel.length * nodeHeight;
      nodesAtLevel.forEach((node, index) => {
        node.width = node.name.length < 14 ? 135 : node.name.length >= 14 && node.name.length <= 23 ? node.name.length * 9.5 : node.name.length * 8.2

        if (level > 0) {
          const parentLevel = levels.get(level - 1);
          if (parentLevel) {
            const parentNodes = parentLevel.filter(parent => node.parents.includes(parent.id));
            if (parentNodes.length > 0) {
              const highestParent = parentNodes.reduce((prev, current) => {
                return (current.width > prev.width) ? current : prev;
              });
              node.x = highestParent.x + highestParent.width + 100;
            } else {
              node.x = (level + 1) * levelWidth;
            }
          }
        } else {
          node.x = (level + 1) * levelWidth;
        }

        node.y = (index + 1) * nodeHeight + (nodeHeight / 2) - (totalHeight / 2);
        node.inX = node.x;
        node.inY = node.y + 15;
        node.outX = node.x + node.width;
        node.outY = node.y + 15;
      });
    });

    const minY = Math.min(50, ...this.nodes.map(item => item.y));
    if (minY < 50) {
      const addValue = 50 - minY;
      this.nodes.forEach(n => {
        n.y = n.y! + addValue;
        n.inX = n.y;
        n.outX = n.y + 120;
      });
    }

    this.svgWidth = Math.max(300, ...this.nodes.map(item => item.x)) + levelWidth;
    this.svgHeight = Math.max(300, ...this.nodes.map(item => item.y)) + nodeHeight;
  }


  generateConnections(): void {
    this.connections = [];
    this.nodes.forEach(node => {
      node.children.forEach(child => {
        this.connections.push({
          from: node.id,
          to: child.id,
          color: child.color
        });
      });
    });
  }

  getNodeById(id: string): Node | undefined {
    return this.nodes.find(node => node.id === id);
  }
}