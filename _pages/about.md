---
layout: profile
permalink: /
title: "Home"
section: home
style: home
window_title: about_me.txt
author_profile: false
redirect_from:
  - /about/
  - /about.html
---

<section id="home">
  <div class="identity">
    <div>
      <div class="greeting">Hello, I’m</div>
      <h1>{{ site.name | escape }}<span class="caret"></span></h1>
    </div>
    <a class="snapshot" data-zoom data-caption="{{ site.name | escape }}" href="{{ '/assets/afterglow/portrait.jpg' | relative_url }}" aria-label="View portrait of {{ site.name | escape }}">
      <img src="{{ '/assets/afterglow/portrait.jpg' | relative_url }}" alt="{{ site.name | escape }} by the lake">
    </a>
  </div>
  <p>I’m a PhD student at <a class="ruc" href="{{ '/experience/' | relative_url }}#renmin">Renmin University of China</a>, currently visiting the <a class="oxford" href="{{ '/experience/' | relative_url }}#oxford">University of Oxford</a>.</p>
  <p>I work on <a class="topic" href="{{ '/research/' | relative_url }}">matrix sketching</a> and <a class="topic" href="{{ '/research/' | relative_url }}#streams">streaming algorithms</a> to make machine learning more efficient.</p>
  <div class="actions">
    <a class="pixel primary" href="{{ '/publications/' | relative_url }}"><svg aria-hidden="true"><use href="#folder"/></svg>Publications</a>
    <a class="pixel" href="{{ '/research/' | relative_url }}"><svg aria-hidden="true"><use href="#scope"/></svg>Research</a>
  </div>
  <div class="bulletin" role="region" aria-label="News">
    <svg aria-hidden="true"><use href="#spark"/></svg>
    <div aria-live="polite">
      {% assign featured = site.publications | where: 'featured_news', true | sort: 'date' | reverse %}
      {% for item in featured %}
        {% assign key = item.slug | downcase %}
        <a href="{{ item.url | relative_url }}"{% unless forloop.first %} hidden{% endunless %}><strong>{{ site.data.paper_notes[key].news_title | default: item.short_title | default: item.title | escape }}</strong> {% if item.publication_status == 'Accepted' %}accepted at{% else %}in{% endif %} <b>{{ item.venue | escape }}{% if item.venue_year %} {{ item.venue_year }}{% endif %}</b></a>
        {% if forloop.first %}<a href="{{ '/events/' | relative_url }}#neurips" hidden><strong>Top Reviewer</strong> at <b>NeurIPS 2026</b></a>{% endif %}
      {% else %}
        <a href="{{ '/events/' | relative_url }}#neurips"><strong>Top Reviewer</strong> at <b>NeurIPS 2026</b></a>
      {% endfor %}
      <a href="{{ '/events/' | relative_url }}#talk" hidden><strong>ICLR pre-talk</strong> at <b>BAAI Community</b></a>
      <a href="{{ '/events/' | relative_url }}#vldb" hidden><strong>Best Paper Candidate</strong> at <b>VLDB 2024</b></a>
    </div>
    <button type="button" title="Previous update" aria-label="Previous update">‹</button>
    <button type="button" title="Next update" aria-label="Next update">›</button>
  </div>
</section>
