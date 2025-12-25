# Markdown Syntax Guide for P4C Resources

This guide shows you how to write content for the Resources pages using Markdown. All content will be displayed with beautiful blob-shaped backgrounds and the P4C aesthetic!

## Headings

Create headings by using hashtags. Each heading will automatically get a blob-shaped background.

```markdown
# Heading 1 - Large gold blob background
## Heading 2 - Medium gold blob background
### Heading 3 - Small gold blob background
#### Heading 4 - Regular heading
##### Heading 5 - Smaller heading
###### Heading 6 - Smallest heading
```

## Text Formatting

Make text **bold**, *italic*, or ***both***:

```markdown
**Bold text** - Use two asterisks
*Italic text* - Use one asterisk
***Bold and italic*** - Use three asterisks
```

## Links

Create links to other pages or external websites:

```markdown
[Link text](https://example.com)
[Internal link](/events)
```

External links automatically show an external link icon!

## Lists

### Unordered Lists

```markdown
- First item
- Second item
- Third item
  - Nested item
  - Another nested item
```

### Ordered Lists

```markdown
1. First step
2. Second step
3. Third step
```

## Blockquotes

Create highlighted quote blocks with blob styling:

```markdown
> This is a blockquote.
> It can span multiple lines.
>
> And even include multiple paragraphs!
```

## Code

### Inline Code

Use single backticks for `inline code`:

```markdown
Use `code` for inline code snippets
```

### Code Blocks

Use triple backticks for larger code blocks:

````markdown
```
function example() {
  console.log("Hello, world!");
}
```
````

## Images

Add images with optional captions:

```markdown
![Image description](https://example.com/image.jpg)
```

The description appears as a caption below the image, and the image gets a blob-shaped frame!

## Horizontal Rules

Create section dividers:

```markdown
---
```

## Tables

Create tables that automatically get blob styling:

```markdown
| Header 1 | Header 2 | Header 3 |
|----------|----------|----------|
| Row 1    | Data     | More     |
| Row 2    | Data     | More     |
```

## Line Breaks

- Single line break: Just press Enter once (creates a new paragraph)
- Two spaces at the end of a line creates a soft break
- Empty line creates a paragraph break

## Tips for Great Content

1. **Use headings to organize** - Break up long content with H2 and H3 headings
2. **Keep paragraphs short** - 2-4 sentences per paragraph is ideal
3. **Use lists** - They're easier to scan than long paragraphs
4. **Add links** - Link to relevant Bible passages, resources, or other P4C pages
5. **Include quotes** - Use blockquotes for Scripture or important points
6. **Preview often** - Use the preview toggle in the admin to see how it looks

## Common Mistakes to Avoid

- **No space after hashtag**: `#Heading` won't work, use `# Heading`
- **Inconsistent list markers**: Pick either `-` or `*` and stick with it
- **Forgetting empty lines**: Put empty lines before and after lists, blockquotes, and code blocks
- **Breaking markdown**: If something looks wrong, check for special characters that need escaping

## Example Page Structure

Here's a good structure for a resource page:

```markdown
# Page Title

A brief introduction to what this page is about.

## Section 1: First Main Topic

Content for the first section. You can include:

- Key points as a list
- Important information
- Links to related resources

### Subsection 1.1

More detailed information about a specific aspect.

> "Important quote or Bible verse here"

## Section 2: Second Main Topic

Continue with more content...

### Action Steps

1. First thing to do
2. Second thing to do
3. Third thing to do

## Learn More

[Related Resource 1](/resources?tab=gospel)
[External Resource](https://example.com)
```

## Getting Help

- **Preview your work**: Use the Eye icon to toggle preview mode
- **Check the markdown**: Common issues are usually spacing or syntax
- **Ask for help**: Contact a master admin if you're stuck

---

**Happy writing!** Your content will help students grow in their faith. 🙏
