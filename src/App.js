import React, { Component } from "react";
import "./App.css";
import * as d3 from "d3";

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      wordFrequency: [],
      userWords: "" 
    };
    this.svgRef = React.createRef();
    this.SVG_WIDTH = 1400;
    this.SVG_HEIGHT = 420;
    this.PADDING = 50;
  }

  componentDidMount() {
    this.renderChart();
  }

  componentDidUpdate(prevProps, prevState) {
    if (prevState.wordFrequency !== this.state.wordFrequency) {
      this.renderChart();
    }
  }

  getWordFrequency = (text) => {
    const stopWords = new Set(
      ["the", "and", "a", "an", "in", "on", "at", "for", "with", "about", "as",
        "by", "to", "of", "from", "that", "which", "who", "whom", "this",
        "these", "those", "it", "its", "they", "their", "them", "we", "our",
        "ours", "you", "your", "yours", "he", "him", "his", "she", "her",
        "hers", "was", "were", "is", "am", "are", "be", "been", "being",
        "have", "has", "had", "having", "do", "does", "did", "doing", "if",
        "each", "how", "what", "with", "without", "through", "over", "under",
        "above", "below", "between", "among", "during", "before", "after",
        "until", "while", "off", "out", "into", "against", "amongst",
        "throughout", "despite", "towards", "upon", "isn't", "aren't", "wasn't",
        "weren't", "haven't", "hasn't", "hadn't", "doesn't", "didn't", "don't",
        "won't", "wouldn't", "can't", "couldn't", "shouldn't", "mustn't",
        "needn't", "daren't"
      ]);
    const words = text.toLowerCase().replace(/[.,/#!$%^&*;:{}=_`~()]/g, "").replace(/\s{2,}/g, " ").split(" ");
    const filteredWords = words.filter(word => !stopWords.has(word));
    return Object.entries(filteredWords.reduce((freq, word) => {
      freq[word] = (freq[word] || 0) + 1;
      return freq;
    }, {}));  

  };

  renderChart() {
    const raw = (this.state.wordFrequency || []).slice(); 
    const wordCount = raw.sort((a, b) => b[1] - a[1]).slice(0, 5);
    const data = wordCount.map(([word, count]) => ({ word, count }));
    const n = data.length;
    const width = this.SVG_WIDTH;
    const height = this.SVG_HEIGHT;
    const padding = this.PADDING;

    const svg = d3
      .select(this.svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .style("background", "#fff");

    if (n === 0) {
      svg.selectAll("text.word").remove();
      return;
    }
    const counts = data.map((d) => d.count);
    const minCount = d3.min(counts);
    const maxCount = d3.max(counts);

    const fontScale = d3
      .scaleLinear()
      .domain([minCount, maxCount || minCount || 1])
      .range([12, 60]);

    const xScale = d3
      .scaleLinear()
      .domain([0, Math.max(0, n-1)])
      .range([padding, width-padding]);

    const yScale = d3
      .scaleLinear()
      .domain([0, Math.max(0, n-1)])
      .range([padding +265, height-padding-40]);
    const texts = svg.selectAll("text.word").data(data, (d) => d.word);

    texts
      .exit()
      .transition()
      .duration(1000)
      .attr("opacity", 0)
      .remove();

    const enter = texts
      .enter()
      .append("text")
      .attr("class", "word")
      .attr("text-anchor", "middle")
      .attr("x", (d, i) => xScale(i))
      .attr("y", height/2)
      .attr("opacity", 0)
      .style("font-weight", 500)
      .style("font-size", "1px") 
      .text((d) => d.word);

    enter
      .transition()
      .duration(1000)
      .attr("opacity", 1)
      .style("font-size", (d) => `${fontScale(d.count)}px`);

    const merged = enter.merge(texts);

    merged
      .transition()
      .duration(1000)
      .attr("x", (d, i) => 
      {
        return xScale(i);
      })
      .attr("y", (d, i) => {
        return yScale(i);
      })
      .style("font-size", (d) => `${fontScale(d.count)}px`)
      .attr("opacity", 1);

    merged.style("pointer-events", "none");
  }

  render() {
    return (
      <div className="parent">
        <div className="child1" style={{ width: 1000 }}>
          <textarea
            id="input_field"
            style={{ height: 150, width: 1000 }}
            value={this.state.userWords}
            onChange={(e) => this.setState({ userWords: e.target.value })}
            placeholder="Paste text here (click 'Generate WordCloud' to update) ..."
          />
          <button
            type="button"
            style={{ marginTop: 10, height: 40, width: 1000 }}
            onClick={() => {
              const input_data = this.state.userWords;
              this.setState({ wordFrequency: this.getWordFrequency(input_data) });
            }}
          >
            Generate WordCloud
          </button>
        </div>
        <div className="child2">
          <svg className="svg_parent" ref={this.svgRef}></svg>
        </div>
      </div>
    );
  }
}

export default App;
